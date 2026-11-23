"""Run against the isolated draft only. QUICK_WINS_ACCOUNTS_FILE contains locally-created test account credentials."""
import json,os,requests
accounts=json.load(open(os.environ['QUICK_WINS_ACCOUNTS_FILE']))
url='http://127.0.0.1:8001';key=os.environ['SUPABASE_ANON_KEY']
def headers(role):
 a=accounts[role];r=requests.post(url+'/auth/v1/token?grant_type=password',headers={'apikey':key},json={'email':a['email'],'password':a['password']});r.raise_for_status();return {'apikey':key,'Authorization':'Bearer '+r.json()['access_token']}
h=headers('provider');other=headers('other')
def read(table,h):
 r=requests.get(url+'/rest/v1/'+table+'?select=*',headers=h);r.raise_for_status();return r.json()
assert all(r['source_agency']=='meta-assurances-et-conseils' for r in read('preregistrations',h))
assert all(r['source_agency']=='meta-assurances-et-conseils' for r in read('agency_opportunities',h))
assert all(r['source_agency']=='asomovit-nettoyage' for r in read('preregistrations',other))
assert read('agency_opportunities',other)==[]
assert len(read('provider_memberships',h))==1
r=requests.post(url+'/rest/v1/rpc/set_provider_lead_status',headers=h,json={'_source':'preregistrations','_lead_id':'22222222-2222-4222-8222-222222222223','_status':'contacte'})
assert r.status_code>=400,'Cross-agency RPC must be refused'
r=requests.post(url+'/rest/v1/provider_lead_states',headers=h,json={'agency_id':read('provider_memberships',h)[0]['agency_id'],'source':'preregistrations','lead_id':'22222222-2222-4222-8222-222222222223','status':'qualifie'})
assert r.status_code>=400,'Direct status writes must be refused'
r=requests.patch(url+'/rest/v1/provider_memberships?user_id=eq.'+accounts['provider']['id'],headers=h,json={'agency_id':'f0f95b8c-0f1b-452d-aa19-098b198956f1'})
assert not r.ok or all(m['agency_id']!='f0f95b8c-0f1b-452d-aa19-098b198956f1' for m in read('provider_memberships',h)),'Provider cannot reassign their agency'
print('PASS: own leads only, cross-agency reads/actions blocked, direct status writes blocked, self-reassignment blocked')
