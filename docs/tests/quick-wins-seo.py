"""Smoke-test rendered page metadata and sitemap on a running preview."""
import requests,xml.etree.ElementTree as ET
from bs4 import BeautifulSoup
base='http://localhost:8080';site='https://page.ma'
paths=['/','/ar','/services','/ar/services','/services/meta-assurances-et-conseils','/ar/services/meta-assurances-et-conseils','/nettoyage-casablanca','/ar/nettoyage-casablanca']
for path in paths:
 r=requests.get(base+path);assert r.status_code==200,(path,r.status_code);s=BeautifulSoup(r.text,'html.parser');assert s.title and s.title.text.strip();assert len(s.find_all('h1'))==1,path
 descriptions=s.select('meta[name=description]');assert len(descriptions)==1 and descriptions[0].get('content'),path
 canonical=s.select('link[rel=canonical]');assert len(canonical)==1 and canonical[0]['href']==site+path,(path,canonical)
 alt={a.get('hreflang'):a.get('href') for a in s.select('link[rel=alternate][hreflang]')};fr=path[3:] or '/' if path.startswith('/ar') else path;ar='/ar' if fr=='/' else '/ar'+fr
 assert alt=={'fr-MA':site+fr,'ar-MA':site+ar,'x-default':site+fr},(path,alt)
 if '/services/' in path:assert len(s.title.text)<60 and len(descriptions[0]['content'])<155
 print('PASS metadata/H1/canonical/hreflang',path)
for prefix in ['','/ar']:
 r=requests.get(base+prefix+'/services?service=Nettoyage&city=Casablanca');s=BeautifulSoup(r.text,'html.parser');assert s.select_one('link[rel=canonical]')['href']==site+prefix+'/services'
 r=requests.get(base+prefix+'/annuaire');s=BeautifulSoup(r.text,'html.parser');assert 'noindex' in s.select_one('meta[name=robots]')['content']
assert requests.get(base+'/wp-content/plugins/old.php').status_code==410
r=requests.get('http://page.ma/',allow_redirects=False);assert r.status_code in (301,308) and r.headers['Location']=='https://page.ma/'
r=requests.get(base+'/sitemap.xml');assert r.status_code==200;tree=ET.fromstring(r.text);urls=[e.text for e in tree.iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
assert site+'/services/meta-assurances-et-conseils' in urls and site+'/ar/services/meta-assurances-et-conseils' in urls
assert site+'/annuaire' not in urls and site+'/ar/annuaire' not in urls
assert all(u.startswith(site+'/') and '?' not in u for u in urls)
assert not any('/pro/espace' in u or '/pro/connexion' in u for u in urls)
print('PASS filtered canonical, noindex exclusions, sitemap agency pairs, 410 and hosted HTTP→HTTPS 301')
