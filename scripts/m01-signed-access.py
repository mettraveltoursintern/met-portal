import base64, json, secrets, subprocess, time, urllib.request, urllib.error, uuid
from m01_ci_common import ROOT, sql
# Keys are temporary local-only test credentials. Never print them or response bodies.
subprocess.run(["supabase","status","--help"],cwd=ROOT,check=True,stdout=subprocess.DEVNULL)
status=json.loads(subprocess.check_output(["supabase","status","-o","json"],cwd=ROOT,text=True,stderr=subprocess.PIPE))
if not isinstance(status,dict): raise AssertionError("Unexpected CLI status shape")
# Print field names only, never status values or credentials.
print("Local CLI status fields:", ", ".join(sorted(status.keys())))
base=(status.get("API_URL") or status.get("SUPABASE_URL") or "").rstrip("/")
assert base=="http://127.0.0.1:54321" or base=="http://localhost:54321", "Nonlocal API rejected"
anon=status.get("ANON_KEY") or status.get("PUBLISHABLE_KEY")
admin=status.get("SERVICE_ROLE_KEY") or status.get("SECRET_KEY")
assert isinstance(anon,str) and anon and isinstance(admin,str) and admin, "Missing local API credentials"
# Local runner only, never on linked/remote databases. PostgreSQL configuration
# overrides PostgREST environment schemas; prove the effective API boundary below.
sql("alter role authenticator in database postgres set pgrst.db_schemas = 'met_api'; notify pgrst, 'reload config'; notify pgrst, 'reload schema';")
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None
opener=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
def call(path, method="GET", token=None, body=None, key=anon, schema="met_api"):
    headers={"apikey":key,"Accept-Profile":schema,"Content-Profile":schema,"Content-Type":"application/json"}
    if token: headers["Authorization"]="Bearer "+token
    req=urllib.request.Request(base+path,data=None if body is None else json.dumps(body).encode(),headers=headers,method=method)
    try:
        with opener.open(req,timeout=15) as r:
            raw=r.read(); return r.status,json.loads(raw) if raw else None
    except urllib.error.HTTPError as e: return e.code,None
def check(ok,label):
    if not ok: raise AssertionError(label)
    print(label+": passed")
def user():
    email="ci-"+uuid.uuid4().hex+"@example.invalid"; password=secrets.token_urlsafe(24)
    code,data=call("/auth/v1/admin/users","POST",admin,{"email":email,"password":password,"email_confirm":True},admin)
    assert code in (200,201), "Local synthetic user creation failed"
    uid=str(uuid.UUID(data["id"]))
    code,data=call("/auth/v1/token?grant_type=password","POST",None,{"email":email,"password":password})
    assert code==200, "Local password sign-in failed"
    return uid,email,data["access_token"]
# Provider-issued tokens, no fabricated SQL JWT claims.
a,ae,at=user(); b,be,bt=user(); _,_,nt=user()
org1="20000000-0000-4000-8000-000000000001";org2="20000000-0000-4000-8000-000000000002"
# IDs parsed as UUID, emails generated above: no external input enters SQL.
sql(f"""insert into core.organizations(id,code,legal_name,display_name,status) values
('{org1}','SIGNED_A','Synthetic A','Synthetic A','active'),('{org2}','SIGNED_B','Synthetic B','Synthetic B','active');
insert into identity.user_profiles(auth_user_id,display_name,verified_email,status) values
('{a}','Synthetic A','{ae}','active'),('{b}','Synthetic B','{be}','active');
insert into identity.memberships(organization_id,user_profile_id,status,joined_at)
select case when auth_user_id='{a}' then '{org1}'::uuid else '{org2}'::uuid end,id,'active',statement_timestamp()
from identity.user_profiles where auth_user_id in ('{a}','{b}');
""")
sql("notify pgrst, 'reload schema';")
path="/rest/v1/my_workspaces?select=organization_id,membership_id,code,display_name"
# Startup/schema reload bounded readiness check, no policy failure hidden.
for _ in range(20):
    code,rows=call(path,token=at)
    if code==200: break
    time.sleep(.5)
check(code==200 and isinstance(rows,list) and [r["organization_id"] for r in rows]==[org1],"Signed A scope")
code,rows=call(path,token=bt)
check(code==200 and [r["organization_id"] for r in rows]==[org2],"Signed B scope")
code,rows=call(path+"&organization_id=eq."+org2,token=at)
check(code==200 and rows==[],"Cross-org filter")
code,rows=call(path,token=nt)
check(code==200 and rows==[],"Verified nonmember")
code,_=call(path)
check(code in (401,403),"Anonymous API denied")
code,_=call("/rest/v1/employees?select=id",token=at,schema="core")
check(code==406,"Raw core schema not exposed")
code,_=call("/rest/v1/my_workspaces?select=organization_id",token=at,schema="public")
check(code==406,"Default public schema no longer exposed")
code,_=call("/rest/v1/my_workspaces","POST",at,{"organization_id":org2})
check(code in (400,401,403,405),"Direct write denied")
code,rows=call("/rest/v1/audit_directory?select=id",token=at)
check(code==200 and rows==[],"No implicit auditor access")
# Tamper signature without changing the claim payload.
parts=at.split("."); assert len(parts)==3
parts[2]=("A" if parts[2][0]!="A" else "B")+parts[2][1:]
code,_=call(path,token=".".join(parts))
check(code in (401,403),"Invalid signature rejected")
sql(f"""update identity.memberships set status='suspended' where organization_id='{org1}';""")
code,rows=call(path,token=at)
check(code==200 and rows==[],"Same signed token denied after suspension")
# Delete B's exact provider session; token signature remains unchanged.
payload=json.loads(base64.urlsafe_b64decode(bt.split(".")[1]+"="*(-len(bt.split(".")[1])%4)))
sid=str(uuid.UUID(payload["session_id"]))
sql(f"delete from auth.sessions where id='{sid}' and user_id='{b}';")
code,rows=call(path,token=bt)
check(code in (401,403) or (code==200 and rows==[]),"Same signed token denied after session removal")
print("Local provider-issued signed-token checks passed; no real MFA or Next HTTPS session tested")
