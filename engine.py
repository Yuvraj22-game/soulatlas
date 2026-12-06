"""SoulAtlas astronomical engine, preserving the original report's numerical model.
SPDX-License-Identifier: AGPL-3.0-or-later
"""
from datetime import datetime, timezone
from pathlib import Path
import re
import numpy as np
import swisseph as swe
from scipy.spatial import cKDTree
from threading import Lock

NAMES = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']
WEIGHTS = {
 'home':{'Moon IC':5,'Venus IC':4,'Jupiter IC':3,'Sun IC':2,'Moon AC':2,'Venus AC':1.5,'Saturn IC':-2,'Mars IC':-2,'Pluto IC':-2,'Uranus IC':-1},
 'career':{'Jupiter MC':5,'Sun MC':5,'Mercury MC':3,'Saturn MC':2,'Mars MC':1.5,'Venus MC':1.5,'Jupiter AC':2,'Sun AC':1.5,'Neptune MC':-2},
 'love':{'Venus DC':5,'Venus AC':3,'Moon DC':3,'Jupiter DC':2.5,'Venus IC':2,'Moon IC':1.5,'Mars DC':-1.5,'Saturn DC':-1.5,'Pluto DC':-1.5},
 'peace':{'Moon IC':5,'Venus IC':4,'Jupiter IC':2,'Neptune IC':1.5,'Venus AC':2,'Moon AC':1,'Mars IC':-3,'Saturn IC':-2,'Pluto IC':-2,'Uranus IC':-1.5},
 'purpose':{'Sun AC':4,'Sun MC':4,'Jupiter AC':4,'Jupiter MC':3,'Uranus AC':3,'Mercury AC':2,'Pluto AC':1.5,'Uranus MC':2,'Mars AC':1,'Saturn MC':1},
}
LEGACY = {'home':.20,'career':.35,'love':.25,'peace':.05,'purpose':.15}
BONUS = {'A':('career',12.5),'B':('love',15),'C':('home',15),'D':('career',12.5),'E':('purpose',15),'F':('peace',15),'G':('purpose',15),'H':('purpose',15)}
LOCK=Lock()

def wrap(x): return (x+180)%360-180

def xyz(lat,lon):
    a,b=np.deg2rad(lat),np.deg2rad(lon)
    return np.array([np.cos(a)*np.cos(b),np.cos(a)*np.sin(b),np.sin(a)]).T

def cities():
    rows=[]
    for line in (Path(__file__).parent/'data/cities.data').read_text(encoding='latin1').splitlines():
        m=re.match(r"(.*?)\s{2,}(.*?)\s+(\d+)°\s*(\d+)'\s*([NS])\s+(\d+)°\s*(\d+)'\s*([OWE])",line)
        if m:
            n,c,a,b,ns,d,e,ew=m.groups()
            rows.append((n,c,(int(a)+int(b)/60)*(-1 if ns=='S' else 1),(int(d)+int(e)/60)*(-1 if ew=='W' else 1)))
    rows=[(n,c,35.4437,139.638) if n=='Yokohama' else (n,c,a,b) for n,c,a,b in rows]
    rows += [('Naraingarh','India',30.48,77.13),('Chandigarh','India',30.73,76.78),('Sendai','Japan',38.27,140.87),('Kobe','Japan',34.69,135.20)]
    seen=set(); out=[]
    for n,c,a,b in rows:
        if n in seen: continue
        seen.add(n)
        if c.strip() and abs(a)<75: out.append((n,c,a,b))
    return out

CITIES=cities()
CITY_XYZ=xyz([c[2] for c in CITIES],[c[3] for c in CITIES])

def planetary_lines(utc):
    u=utc.astimezone(timezone.utc)
    h=u.hour+u.minute/60+u.second/3600+u.microsecond/3.6e9
    with LOCK:
        j=swe.julday(u.year,u.month,u.day,h)
        gst=swe.sidtime(j)*15
        positions=[swe.calc_ut(j,i,swe.FLG_MOSEPH|swe.FLG_EQUATORIAL)[0][:2] for i in range(10)]
    lines={}; vals=[]
    for p,(ra,dec) in zip(NAMES,positions):
        mc=wrap(ra-gst); ic=wrap(mc+180)
        vals.append(dict(planet=p,ra=ra,dec=dec,mc=mc,ic=ic))
        lat=np.linspace(-90,90,3601)
        for k,l in [('MC',mc),('IC',ic)]: lines[p+' '+k]=(lat,np.full_like(lat,l))
        lat=np.linspace(-90+abs(dec),90-abs(dec),3601)
        h=np.rad2deg(np.arccos(np.clip(-np.tan(np.deg2rad(lat))*np.tan(np.deg2rad(dec)),-1,1)))
        for k,sign in [('AC',-1),('DC',1)]: lines[p+' '+k]=(lat,wrap(mc+sign*h))
    return vals,lines

def category_weights(priorities,mode):
    if mode=='original': return LEGACY.copy()
    if mode=='neutral': return dict.fromkeys(LEGACY,.2)
    w={'home':20,'career':10,'love':10,'peace':5,'purpose':15}
    for p in priorities:
        k,v=BONUS[p]; w[k]+=v
    return {k:v/sum(w.values()) for k,v in w.items()}

COUNTRIES={'Kanada':'Canada','Island':'Iceland','Elfenbeinküste':'Côte d’Ivoire','Indien':'India','Deutschland':'Germany','Großbritannien':'United Kingdom','Australien':'Australia','Neuseeland':'New Zealand','Sowjetunion':'Former USSR (historical dataset)','Korea Dvr':'North Korea','Frankreich':'France','Italien':'Italy','Spanien':'Spain','Norwegen':'Norway','Schweden':'Sweden','Dänemark':'Denmark','Finnland':'Finland','Schweiz':'Switzerland','Österreich':'Austria','Niederlande':'Netherlands','Belgien':'Belgium','Brasilien':'Brazil','Mexiko':'Mexico','China Vr':'China','Südafrika':'South Africa','Ägypten':'Egypt','Türkei':'Türkiye','Griechenland':'Greece','Tunesien':'Tunisia','Salomonen':'Solomon Islands'}

def calculate(utc, priorities=('A','B','D'),mode='personalized'):
    vals,lines=planetary_lines(utc)
    distances={}
    for k,(lat,lon) in lines.items():
        d=cKDTree(xyz(lat,lon)).query(CITY_XYZ)[0]
        distances[k]=6371*2*np.arcsin(np.clip(d/2,0,1))
    scores={k:sum(v*np.exp(-(distances[l]/350)**2) for l,v in w.items())/max(w.values()) for k,w in WEIGHTS.items()}
    w=category_weights(priorities,mode)
    overall=sum(scores[k]*v for k,v in w.items())
    neutral=np.mean(list(scores.values()),axis=0)
    def row(i):
        n,c,lat,lon=CITIES[i]; near=sorted(distances,key=lambda k:distances[k][i])[:4]
        return dict(city=n,country=COUNTRIES.get(c,c),lat=lat,lon=lon,score=float(overall[i]*100),categories={k:float(v[i]*100) for k,v in scores.items()},nearest=[dict(line=k,km=float(distances[k][i])) for k in near])
    def pick(i,line=None):
        r=row(i)
        if line: r.update(featured_line=line,distance_km=float(distances[line][i]))
        return r
    def top(arr,n=10): return [row(i) for i in np.argsort(-arr,kind='stable')[:n]]
    japan=[row(i) for i in np.argsort(-overall,kind='stable') if CITIES[i][1]=='Japan']
    highlights={'home':pick(np.argmin(distances['Moon IC']),'Moon IC'),'career':pick(np.argmax(scores['career']),'Sun MC'),'love':pick(np.argmax(scores['love']),'Venus DC'),'peace':pick(np.argmax(scores['peace']),'Venus IC'),'growth':pick(np.argmin(distances['Jupiter MC']),'Jupiter MC'),'purpose':pick(np.argmax(scores['purpose']),'Uranus MC')}
    return dict(engine=swe.version,model='original-v1',count=len(CITIES),utc=utc.astimezone(timezone.utc).isoformat(),weights=w,planets=vals,top=top(overall),neutral_top=top(neutral),japan=japan,highlights=highlights,lines={k:np.round(np.column_stack((lat[::5],lon[::5])),5).tolist() for k,(lat,lon) in lines.items()})
