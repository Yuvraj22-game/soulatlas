"""SPDX-License-Identifier: AGPL-3.0-or-later"""
import html
import io
import os
import re
from datetime import datetime, timezone
from functools import lru_cache
from ipaddress import ip_address
from pathlib import Path
from threading import BoundedSemaphore
from typing import Literal
from urllib.parse import urlsplit
from xml.etree import ElementTree
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from fastapi import FastAPI, HTTPException, Request as FastAPIRequest
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, RedirectResponse, Response
import qrcode
from qrcode.image.svg import SvgPathImage
import zipfile
from pydantic import BaseModel, Field, field_validator
from engine import calculate

app=FastAPI(title='SoulAtlas',version='1.0.0')
ROOT=Path(__file__).parent
MAX_REQUEST_BYTES=16_384
DEFAULT_PUBLIC_SITE_URL='https://soulatlas.onrender.com'
CALCULATION_SLOTS=BoundedSemaphore(2)

@app.middleware('http')
async def limit_and_secure_request(request: FastAPIRequest, call_next):
    content_length=request.headers.get('content-length')
    if content_length:
        try:
            if int(content_length)>MAX_REQUEST_BYTES:
                return Response(status_code=413,content='Request body too large')
        except ValueError:
            return Response(status_code=400,content='Invalid content length')
    if request.method=='POST':
        body=await request.body()
        if len(body)>MAX_REQUEST_BYTES:
            return Response(status_code=413,content='Request body too large')
    response=await call_next(request)
    response.headers['X-Content-Type-Options']='nosniff'
    response.headers['Referrer-Policy']='no-referrer'
    response.headers['Permissions-Policy']='camera=(), microphone=(), geolocation=()'
    response.headers['X-Frame-Options']='DENY'
    return response

class Request(BaseModel):
    date: str=Field(min_length=10,max_length=10)
    time: str=Field(min_length=5,max_length=5)
    birthplace: str=Field(min_length=1,max_length=100)
    timezone: str=Field(min_length=1,max_length=100)
    fold: Literal[0,1]=0
    priorities: list[Literal['A','B','C','D','E','F','G','H']]=Field(min_length=1,max_length=3)
    mode: Literal['original','personalized','neutral']='personalized'
    answers: dict[str,str]=Field(default_factory=dict,max_length=20)
    @field_validator('date')
    @classmethod
    def valid_date_shape(cls,v):
        if not re.fullmatch(r'\d{4}-\d{2}-\d{2}',v):
            raise ValueError('Birth date must use YYYY-MM-DD')
        return v
    @field_validator('time')
    @classmethod
    def valid_time_shape(cls,v):
        if not re.fullmatch(r'(?:[01]\d|2[0-3]):[0-5]\d',v):
            raise ValueError('Local birth time must use HH:MM')
        return v
    @field_validator('birthplace')
    @classmethod
    def valid_birthplace(cls,v):
        if not v.strip():
            raise ValueError('Enter a city and country label')
        return v.strip()
    @field_validator('timezone')
    @classmethod
    def valid_timezone_shape(cls,v):
        zone=v.strip()
        if not zone or (zone!='UTC' and '/' not in zone):
            raise ValueError('Enter a valid IANA time zone')
        return v.strip()
    @field_validator('answers')
    @classmethod
    def valid_answers(cls,v):
        for key in v:
            if not key.isdigit() or int(key)<0 or int(key)>18:
                raise ValueError('Invalid profile answer key')
        return v
    @field_validator('priorities')
    @classmethod
    def unique(cls,v):
        if len(v)!=len(set(v)): raise ValueError('Choose distinct priorities')
        return v

@app.get('/api/health')
def health(): return {'status':'ok'}

@app.get('/sitemap.xml',include_in_schema=False)
def sitemap():
    root=ElementTree.Element('urlset',{'xmlns':'http://www.sitemaps.org/schemas/sitemap/0.9'})
    entry=ElementTree.SubElement(root,'url')
    ElementTree.SubElement(entry,'loc').text=f'{public_site_url()}/'
    return Response(ElementTree.tostring(root,encoding='utf-8',xml_declaration=True),media_type='application/xml')

@app.get('/robots.txt',include_in_schema=False)
def robots():
    content=(
        'User-agent: *\n'
        'Allow: /\n'
        'Disallow: /api/\n'
        'Disallow: /docs\n'
        'Disallow: /openapi.json\n\n'
        f'Sitemap: {public_site_url()}/sitemap.xml\n'
    )
    return Response(content,media_type='text/plain')

def _https_origin(value):
    try:
        parsed=urlsplit(value.strip())
        raw_host=parsed.hostname
        if parsed.scheme!='https' or not parsed.netloc or not raw_host or parsed.username or parsed.password:
            return None
        if any(character.isspace() for character in value):
            return None
        host=raw_host.encode('idna').decode('ascii').lower().rstrip('.')
        if host=='localhost' or host.endswith('.localhost') or host=='testserver' or '.' not in host:
            return None
        try:
            ip_address(host)
            return None
        except ValueError:
            pass
        if any(not label or len(label)>63 or not re.fullmatch(r'[a-z0-9](?:[a-z0-9-]*[a-z0-9])?',label) for label in host.split('.')):
            return None
        port=parsed.port
        if port is not None and not 1<=port<=65535:
            return None
        return f'https://{host}{f":{port}" if port and port!=443 else ""}'
    except ValueError:
        return None

def public_site_url():
    return _https_origin(os.getenv('PUBLIC_SITE_URL','')) or DEFAULT_PUBLIC_SITE_URL

@lru_cache(maxsize=4)
def _share_qr_svg(site_url):
    qr=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M,box_size=8,border=4)
    qr.add_data(site_url)
    qr.make(fit=True)
    image=qr.make_image(image_factory=SvgPathImage,fill_color='#0b0d19',back_color='#ffffff')
    output=io.BytesIO()
    image.save(output)
    return output.getvalue()

@app.get('/api/share-qr.svg')
def share_qr():
    return Response(
        _share_qr_svg(public_site_url()),
        media_type='image/svg+xml',
        headers={'Cache-Control':'public, max-age=86400','Content-Disposition':'inline; filename="soulatlas-qr.svg"'}
    )

@app.post('/api/report')
def report(req:Request):
    try:
        local=datetime.fromisoformat(req.date+'T'+req.time)
        if local.tzinfo is not None: raise ValueError('Enter local time, not an offset')
        if not 1800<=local.year<=datetime.now().year or local.date()>datetime.now().date(): raise ValueError('Birth date must be between 1800 and today')
        tz=ZoneInfo(req.timezone)
        aware=local.replace(tzinfo=tz,fold=req.fold)
        utc=aware.astimezone(timezone.utc)
        if utc.astimezone(tz).replace(tzinfo=None)!=local: raise ValueError('This local time did not exist due to a clock change')
        ambiguous=local.replace(tzinfo=tz,fold=0).utcoffset()!=local.replace(tzinfo=tz,fold=1).utcoffset()
    except (ValueError,ZoneInfoNotFoundError) as exc:
        raise HTTPException(422,detail=str(exc)) from exc
    if not CALCULATION_SLOTS.acquire(blocking=False):
        raise HTTPException(503,detail='Calculation capacity is temporarily busy. Please retry.')
    try:
        result=calculate(utc,req.priorities,req.mode)
    finally:
        CALCULATION_SLOTS.release()
    result.update(birthplace=req.birthplace,local=aware.isoformat(),ambiguous_time=ambiguous,mode=req.mode)
    return result

@app.get('/api/docs-source')
def source():
    buf=io.BytesIO()
    with zipfile.ZipFile(buf,'w',zipfile.ZIP_DEFLATED) as z:
        for file in [*(ROOT/n for n in ['app.py','engine.py','README.md','LICENSE','requirements.txt','Dockerfile','render.yaml','.python-version','.dockerignore','make_background.py','AGENT_PROMPT.md','.gitignore','package.json','package-lock.json','playwright.config.js']), *[p for d in ['static','data','tests','licenses'] for p in (ROOT/d).rglob('*')]]:
            rel=file.relative_to(ROOT)
            if file.is_file() and not any(part in {'.venv','.git','__pycache__','.env','node_modules','test-results','playwright-report'} for part in rel.parts) and file.suffix not in {'.pyc','.zip'}:
                z.write(file,rel)
    return Response(buf.getvalue(),media_type='application/zip',headers={'Content-Disposition':'attachment; filename=SoulAtlas-source.zip'})

@app.get('/')
def index():
    site_url=html.escape(public_site_url(),quote=True)
    page=(ROOT/'static/index.html').read_text(encoding='utf-8').replace('__PUBLIC_SITE_URL__',site_url)
    return HTMLResponse(page,headers={'Cache-Control':'no-cache'})

@app.get('/static/index.html',include_in_schema=False)
def static_index(): return RedirectResponse('/',status_code=307)

app.mount('/static',StaticFiles(directory=ROOT/'static'),name='static')
