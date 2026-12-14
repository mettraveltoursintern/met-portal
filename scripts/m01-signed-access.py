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
    except urllib.error.HTTPError as e:
        # Only allow a structured error identifier and status into diagnostics.
        # Never return or print message/detail/hint, response bodies or headers.
        error_code=None
        try:
            payload=json.loads(e.read(65536))
            candidate=payload.get("code") if isinstance(payload,dict) else None
            if isinstance(candidate,str) and __import__("re").fullmatch(r"(?:[0-9A-Z]{5}|PGRST[0-9]{3})",candidate):
                error_code=candidate
        except (ValueError,TypeError): pass
        return e.code,{"error_code":error_code}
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
# Verify effective ACLs for every exposed view, including column-level grants,
# before exercising write requests. A join view may be intrinsically non-updatable
# and reject before a privilege check, so it is not sufficient on its own.
acl=sql("""select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
cross join (values ('anon'),('authenticated'),('service_role')) r(role_name)
where n.nspname='met_api' and c.relkind in ('r','v','m','p','f')
and (has_table_privilege(r.role_name,c.oid,'INSERT,UPDATE,DELETE,TRUNCATE')
or has_any_column_privilege(r.role_name,c.oid,'INSERT,UPDATE'));""")
check(acl=="0","No API mutation privileges (table or column)")
# Preserve a complete snapshot of the two underlying tables for the join view.
snapshot_query="""select jsonb_build_array(
(select jsonb_agg(to_jsonb(o) order by o.id) from core.organizations o),
(select jsonb_agg(to_jsonb(m) order by m.id) from identity.memberships m))::text;"""
before=sql(snapshot_query)
code,err=call("/rest/v1/my_workspaces","POST",at,{"organization_id":org2})
error_code=err.get("error_code") if isinstance(err,dict) else None
print("Workspace POST: HTTP",code,"error code",error_code)
# PostgreSQL's join-view rewrite can reject with 55000 or 0A000 before ACL
# enforcement; PostgREST can map those errors to 500/501. Do not treat any
# arbitrary server error as a pass. Require a recognized read-only error,
# or the original client-denial statuses, AND unchanged database state.
check(code in (400,401,403,405) or
      (code in (500,501) and error_code in ("55000","0A000")),
      "Direct workspace write denied")
check(sql(snapshot_query)==before,"Workspace write left canonical rows unchanged")
# Independently prove denial against a simple automatically updatable view,
# with a real readable row and otherwise valid payloads, not a malformed write.
dept=str(uuid.uuid4()); role=str(uuid.uuid4()); permission=str(uuid.uuid4())
sql(f"""insert into core.departments(id,organization_id,code,name) values('{dept}','{org1}','SIGNED_TEST','Original');
insert into identity.roles(id,organization_id,code,name) values('{role}','{org1}','signed.reader','Synthetic reader');
insert into identity.permissions(id,organization_id,code) values('{permission}','{org1}','department.read');
insert into identity.role_permissions(organization_id,role_id,permission_id) values('{org1}','{role}','{permission}');
insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,granted_by_membership_id)
select '{org1}',id,'{role}','organization',id from identity.memberships where organization_id='{org1}';""")
dept_path="/rest/v1/department_directory?id=eq."+dept
code,rows=call(dept_path,token=at)
check(code==200 and isinstance(rows,list) and len(rows)==1 and rows[0]["id"]==dept and rows[0]["name"]=="Original","Readable department fixture")
dept_snapshot="select jsonb_agg(to_jsonb(d) order by d.id)::text from core.departments d;"
before=sql(dept_snapshot)
for method,request_path,body in (
    ("POST","/rest/v1/department_directory",{"organization_id":org1,"code":"UNAUTHORIZED","name":"Unauthorized"}),
    ("PATCH",dept_path,{"name":"Unauthorized"}),
    ("DELETE",dept_path,None),
):
    code,err=call(request_path,method,at,body)
    error_code=err.get("error_code") if isinstance(err,dict) else None
    print("Department",method,": HTTP",code,"error code",error_code)
    check(code==403 and error_code=="42501","Department "+method+" denied by privileges")
    check(sql(dept_snapshot)==before,"Department "+method+" left canonical rows unchanged")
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
