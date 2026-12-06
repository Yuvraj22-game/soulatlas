import unittest
import io
import os
import zipfile
from unittest.mock import patch
from fastapi.testclient import TestClient
from app import CALCULATION_SLOTS, app

class ApiTests(unittest.TestCase):
    def setUp(self):
        self.client=TestClient(app)
        self.body=dict(date='1998-01-01',time='01:30',birthplace='Example city',timezone='Asia/Kolkata',priorities=['A','B','D'])
    def test_utc(self):
        r=self.client.post('/api/report',json=self.body)
        self.assertEqual(r.status_code,200)
        self.assertEqual(r.json()['utc'],'1997-12-31T20:00:00+00:00')
    def test_identical_requests_are_deterministic(self):
        first=self.client.post('/api/report',json=self.body)
        second=self.client.post('/api/report',json=self.body)
        self.assertEqual(first.status_code,200)
        self.assertEqual(second.status_code,200)
        self.assertEqual(first.json(),second.json())
    def test_validation(self):
        for patch in [{'timezone':'invalid'},{'priorities':['A','A']},{'date':'2024-03-10','time':'02:30','timezone':'America/New_York'}]:
            self.assertEqual(self.client.post('/api/report',json={**self.body,**patch}).status_code,422)
    def test_midnight_rollover(self):
        r=self.client.post('/api/report',json={**self.body,'date':'1998-01-01','time':'00:30','timezone':'America/Los_Angeles'})
        self.assertEqual(r.status_code,200)
        self.assertEqual(r.json()['utc'],'1998-01-01T08:30:00+00:00')
    def test_dst_gap_and_repeat(self):
        gap={**self.body,'date':'2024-03-10','time':'02:30','timezone':'America/New_York','fold':0}
        repeated={**self.body,'date':'2024-11-03','time':'01:30','timezone':'America/New_York','fold':0}
        second={**repeated,'fold':1}
        self.assertEqual(self.client.post('/api/report',json=gap).status_code,422)
        first=self.client.post('/api/report',json=repeated)
        self.assertEqual(first.status_code,200)
        self.assertNotEqual(first.json()['utc'],self.client.post('/api/report',json=second).json()['utc'])
    def test_invalid_time_and_future_date(self):
        cases=[
            {**self.body,'time':'24:30'},
            {**self.body,'time':'12:60'},
            {**self.body,'date':'2999-01-01','time':'12:00'},
            {**self.body,'timezone':'UTC','birthplace':'   '},
            {**self.body,'priorities':['A','B','C','D']},
            {**self.body,'mode':'other'},
        ]
        for body in cases:
            self.assertEqual(self.client.post('/api/report',json=body).status_code,422)
    def test_request_body_limit(self):
        r=self.client.post('/api/report',content='x'*20_000,headers={'Content-Type':'application/json'})
        self.assertEqual(r.status_code,413)
    def test_calculation_capacity(self):
        acquired=[]
        try:
            for _ in range(2):
                acquired.append(CALCULATION_SLOTS.acquire(blocking=False))
            response=self.client.post('/api/report',json=self.body)
            self.assertEqual(response.status_code,503)
            self.assertIn('temporarily busy',response.json()['detail'])
        finally:
            for slot in acquired:
                if slot: CALCULATION_SLOTS.release()
    def test_assets(self):
        with patch.dict(os.environ,{'PUBLIC_SITE_URL':''}):
            page=self.client.get('/')
        self.assertEqual(page.status_code,200)
        self.assertIn('https://soulatlas.onrender.com/',page.text)
        self.assertNotIn('__PUBLIC_SITE_URL__',page.text)
        static_index=self.client.get('/static/index.html',follow_redirects=False)
        self.assertEqual(static_index.status_code,307)
        self.assertEqual(static_index.headers['location'],'/')
        for path in ['/static/app.js','/static/style.css','/static/world.png','/static/favicon.svg','/static/social-preview.png']:
            self.assertEqual(self.client.get(path).status_code,200)
        with patch.dict(os.environ,{'PUBLIC_SITE_URL':''}):
            qr=self.client.get('/api/share-qr.svg')
        self.assertEqual(qr.status_code,200)
        self.assertIn('image/svg+xml',qr.headers['content-type'])
        self.assertIn(b'<svg',qr.content)
        self.assertNotIn(b'localhost',qr.content)
        archive=self.client.get('/api/docs-source')
        self.assertEqual(archive.status_code,200)
        with zipfile.ZipFile(io.BytesIO(archive.content)) as source:
            self.assertIn('render.yaml',source.namelist())
            self.assertIn('static/social-preview.png',source.namelist())
            self.assertIn('static/favicon.svg',source.namelist())
    def test_public_url_configuration(self):
        with patch.dict(os.environ,{'PUBLIC_SITE_URL':'https://atlas.example/'}):
            page=self.client.get('/')
            self.assertIn('https://atlas.example/',page.text)
            self.assertIn('https://atlas.example/static/social-preview.png',page.text)
            configured_qr=self.client.get('/api/share-qr.svg')
        with patch.dict(os.environ,{'PUBLIC_SITE_URL':''}):
            default_qr=self.client.get('/api/share-qr.svg')
        self.assertNotEqual(configured_qr.content,default_qr.content)
        with patch.dict(os.environ,{'PUBLIC_SITE_URL':'http://localhost:8000'}):
            local_config_page=self.client.get('/')
        self.assertIn('https://soulatlas.onrender.com/',local_config_page.text)
        self.assertNotIn('http://localhost:8000',local_config_page.text)
        with patch.dict(os.environ,{'PUBLIC_SITE_URL':'https://example.com"><script>'}):
            invalid_config_page=self.client.get('/')
        self.assertIn('https://soulatlas.onrender.com/',invalid_config_page.text)
        self.assertNotIn('example.com',invalid_config_page.text)
