-- Local disposable Supabase only. M01.1 and M01.2 tests must run BEFORE applying M01.3.
-- These are synthetic SQL-role/claim tests, not signed JWT or HTTP authentication tests.
-- Auth users and sessions are temporary, no real credentials, no network or email.
begin;
do $fixture$
declare
  a uuid; b uuid; da uuid; db uuid; dc uuid; ea uuid; eb uuid; ec uuid;
  ua uuid:=gen_random_uuid(); ub uuid:=gen_random_uuid(); ux uuid:=gen_random_uuid();
  sa uuid:=gen_random_uuid(); sa1 uuid:=gen_random_uuid(); sb uuid:=gen_random_uuid(); sx uuid:=gen_random_uuid();
  pa uuid; pb uuid; px uuid; ma uuid; mb uuid; mc uuid; rd uuid; ri uuid; rs uuid; rf uuid; re uuid;
  g uuid; permission_code text; permission_id uuid;
begin
  insert into core.organizations(code,legal_name,display_name,status) values('RLS_A','Synthetic A','Synthetic A','active') returning id into a;
  insert into core.organizations(code,legal_name,display_name,status) values('RLS_B','Synthetic B','Synthetic B','active') returning id into b;
  insert into core.departments(organization_id,code,name) values(a,'A','Dept A') returning id into da;
  insert into core.departments(organization_id,code,name,parent_id) values(a,'B','Dept B',da) returning id into db;
  insert into core.departments(organization_id,code,name) values(b,'A','Other org') returning id into dc;
  insert into core.positions(organization_id,department_id,code,title) values(a,da,'P1','Dept A position'),(a,db,'P2','Dept B position'),(b,dc,'P1','Other org position');
  insert into core.employees(organization_id,employee_code,full_name,primary_department_id,employment_type,status,work_email)
    values(a,'A','Synthetic A',da,'test','active','private@example.invalid') returning id into ea;
  insert into core.employees(organization_id,employee_code,full_name,primary_department_id,employment_type,status)
    values(a,'B','Synthetic B',db,'test','active') returning id into eb;
  insert into core.employees(organization_id,employee_code,full_name,primary_department_id,employment_type,status)
    values(b,'C','Synthetic C',dc,'test','active') returning id into ec;
  insert into core.employees(organization_id,employee_code,full_name,employment_type,status)
    values(a,'U','Unassigned synthetic','test','active');
  insert into auth.users(id,email,email_confirmed_at,is_anonymous,aud,role,created_at,updated_at)
    values(ua,'rls-a@example.invalid',now(),false,'authenticated','authenticated',now(),now()),
          (ub,'rls-b@example.invalid',now(),false,'authenticated','authenticated',now(),now()),
          (ux,'rls-x@example.invalid',now(),false,'authenticated','authenticated',now(),now());
  insert into auth.sessions(id,user_id,aal,not_after,created_at,updated_at)
    values(sa,ua,'aal2',now()+interval '1 day',now(),now()),
          (sa1,ua,'aal1',now()+interval '1 day',now(),now()),
          (sb,ub,'aal1',now()+interval '1 day',now(),now()),
          (sx,ux,'aal1',now()+interval '1 day',now(),now());
  insert into identity.user_profiles(auth_user_id,display_name,verified_email,status)
    values(ua,'Synthetic A','rls-a@example.invalid','active') returning id into pa;
  insert into identity.user_profiles(auth_user_id,display_name,verified_email,status)
    values(ub,'Synthetic B','rls-b@example.invalid','active') returning id into pb;
  insert into identity.user_profiles(auth_user_id,display_name,verified_email,status)
    values(ux,'Synthetic no membership','rls-x@example.invalid','active') returning id into px;
  insert into identity.memberships(organization_id,user_profile_id,employee_id,status,joined_at)
    values(a,pa,ea,'active',now()-interval '1 hour') returning id into ma;
  insert into identity.memberships(organization_id,user_profile_id,employee_id,status,joined_at)
    values(a,pb,eb,'active',now()-interval '1 hour') returning id into mb;
  insert into identity.memberships(organization_id,user_profile_id,employee_id,status,joined_at)
    values(b,pb,ec,'active',now()-interval '1 hour') returning id into mc;
  insert into identity.roles(organization_id,code,name) values(a,'dept.reader','Department reader') returning id into rd;
  insert into identity.roles(organization_id,code,name) values(a,'identity.admin','Identity admin') returning id into ri;
  insert into identity.roles(organization_id,code,name) values(a,'self.reader','Self reader') returning id into rs;
  insert into identity.roles(organization_id,code,name) values(a,'future.reader','Future reader') returning id into rf;
  insert into identity.roles(organization_id,code,name) values(a,'expired.reader','Expired reader') returning id into re;
  foreach permission_code in array array['department.read','employee.read.scoped','profile.read.self','employee.read.self',
     'identity.membership.manage','identity.role.manage','identity.grant.manage','identity.invite','audit.read'] loop
    insert into identity.permissions(organization_id,code) values(a,permission_code) returning id into permission_id;
    if permission_code in ('department.read','employee.read.scoped') then
      insert into identity.role_permissions(organization_id,role_id,permission_id) values(a,rd,permission_id);
    elsif permission_code in ('profile.read.self','employee.read.self') then
      insert into identity.role_permissions(organization_id,role_id,permission_id) values(a,rs,permission_id);
    elsif permission_code like 'identity.%' then
      insert into identity.role_permissions(organization_id,role_id,permission_id) values(a,ri,permission_id);
    else
      insert into identity.role_permissions(organization_id,role_id,permission_id) values(a,rf,permission_id),(a,re,permission_id);
    end if;
  end loop;
  insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,department_id,granted_by_membership_id)
    values(a,ma,rd,'department',da,ma) returning id into g;
  insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,granted_by_membership_id)
    values(a,ma,ri,'organization',ma),(a,ma,rs,'organization',ma),(a,mb,rs,'organization',ma);
  insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,starts_at,granted_by_membership_id)
    values(a,ma,rf,'organization',now()+interval '1 day',ma);
  insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,starts_at,ends_at,granted_by_membership_id)
    values(a,ma,re,'organization',now()-interval '2 days',now()-interval '1 day',ma);
  insert into identity.invitations(organization_id,email,expires_at,invited_by_membership_id)
    values(a,'test-invite@example.invalid',now()+interval '1 day',ma);
  insert into platform.audit_events(organization_id,actor_type,actor_membership_id,action,module,resource_type,outcome,request_correlation_id)
    values(a,'membership',ma,'test','test','test','succeeded','rls-fixture');
  perform set_config('met.rls.fixture',jsonb_build_object('a',a,'b',b,'da',da,'db',db,'dc',dc,'ua',ua,'ub',ub,'ux',ux,
    'sa',sa,'sa1',sa1,'sb',sb,'sx',sx,'ma',ma,'mb',mb,'pa',pa,'ea',ea,'eb',eb,'g',g,'rd',rd,'ri',ri)::text,true);
end;
$fixture$;

-- Authenticate as A using simulated gateway claims.
set local role authenticated;
do $checks$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb; a uuid:=(f->>'a')::uuid; b uuid:=(f->>'b')::uuid;
 da uuid:=(f->>'da')::uuid; db uuid:=(f->>'db')::uuid; ea uuid:=(f->>'ea')::uuid; eb uuid:=(f->>'eb')::uuid;
begin
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa','user_metadata',jsonb_build_object('role','owner'))::text,true);
 if met_authz.current_membership(a)<>(f->>'ma')::uuid or met_authz.current_membership(a) is null then raise exception 'Active membership not found'; end if;
 if met_authz.current_membership(b) is not null then raise exception 'Cross-org membership leaked'; end if;
 if not met_authz.has_permission(a,'department.read',da) or met_authz.has_permission(a,'department.read',db) or met_authz.has_permission(a,'department.read',null) then raise exception 'Department scope incorrect'; end if;
 if met_authz.has_permission(a,'department.read',(f->>'dc')::uuid) or met_authz.has_permission(b,'department.read',null) then raise exception 'Cross-org permission'; end if;
 if met_authz.has_permission(a,'audit.read',null) or met_authz.has_permission(a,'finance.read',null) then raise exception 'Future/expired or implicit privilege'; end if;
 if (select count(id) from core.organizations)<>1 then raise exception 'Org list not isolated'; end if;
 if (select count(id) from core.departments)<>1 or not exists(select 1 from core.departments where id=da) then raise exception 'Department policy failed'; end if;
 if (select count(id) from core.positions)<>1 then raise exception 'Position scope failed'; end if;
 if (select count(id) from core.employees)<>1 or not exists(select 1 from core.employees where id=ea) then raise exception 'Employee scope failed'; end if;
 if (select count(id) from identity.user_profiles)<>1 or not exists(select 1 from identity.user_profiles where id=(f->>'pa')::uuid) then raise exception 'Profile self policy failed'; end if;
 if (select count(id) from identity.memberships)<>2 or (select count(id) from identity.invitations)<>1 or (select count(id) from identity.roles)<>5 then raise exception 'AAL2 admin read failed'; end if;
 if (select count(role_id) from identity.role_permissions)<>10 or (select count(id) from identity.role_grants)<>6 or (select count(id) from identity.permissions)<>9 then raise exception 'Admin catalog read failed'; end if;
 begin
   perform work_email from core.employees where id=ea;
   raise exception 'Sensitive employee column readable';
 exception when insufficient_privilege then null; end;
 begin
   perform auth_user_id from identity.user_profiles;
   raise exception 'Provider binding readable';
 exception when insufficient_privilege then null; end;
 begin
   perform id from platform.audit_events;
   raise exception 'Audit readable before redaction policy';
 exception when insufficient_privilege then null; end;
 begin
   perform membership_id from identity.user_preferences;
   raise exception 'Preference payload table exposed';
 exception when insufficient_privilege then null; end;
 begin
   perform id from core.reporting_lines;
   raise exception 'Reporting history exposed';
 exception when insufficient_privilege then null; end;
 begin
   update core.departments set name='Unauthorized' where id=da;
   raise exception 'Direct update succeeded';
 exception when insufficient_privilege then null; end;
 begin
   insert into identity.roles(organization_id,code,name) values(a,'bad','bad');
   raise exception 'Direct role insertion succeeded';
 exception when insufficient_privilege then null; end;
 begin
   delete from identity.role_grants where membership_id=(f->>'ma')::uuid;
   raise exception 'Direct grant deletion succeeded';
 exception when insufficient_privilege then null; end;
 begin
   perform met_authz.session_actor();
   raise exception 'Internal session helper callable';
 exception when insufficient_privilege then null; end;
 -- AAL2 claim with AAL1 database session must NOT elevate admin.
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa1')::text,true);
 if met_authz.has_permission(a,'identity.role.manage',null) or (select count(id) from identity.roles)<>0 or (select count(id) from identity.memberships)<>1 then raise exception 'AAL1 session elevated'; end if;
 -- Real AAL2 session but lower-assurance JWT also denied.
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal1','session_id',f->>'sa')::text,true);
 if met_authz.has_permission(a,'identity.role.manage',null) then raise exception 'AAL1 JWT elevated'; end if;
 -- B is own-record-only in A; active membership in B has no role grants.
 perform set_config('request.jwt.claim.sub',f->>'ub',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ub','role','authenticated','aal','aal1','session_id',f->>'sb','user_metadata',jsonb_build_object('role','admin'))::text,true);
 if (select count(id) from core.organizations)<>2 or (select count(id) from identity.memberships)<>2 then raise exception 'Multi-org membership discovery failed'; end if;
 if (select count(id) from core.employees)<>1 or not exists(select 1 from core.employees where id=eb) then raise exception 'Own employee or no-role restriction failed'; end if;
 if (select count(id) from core.departments)<>0 or (select count(id) from identity.roles)<>0 then raise exception 'Position or metadata implied permissions'; end if;
 -- Non-member cannot list even own global profile.
 perform set_config('request.jwt.claim.sub',f->>'ux',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ux','role','authenticated','aal','aal1','session_id',f->>'sx')::text,true);
 if (select count(id) from core.organizations)<>0 or (select count(id) from identity.user_profiles)<>0 then raise exception 'Nonmember data leak'; end if;
 -- Wrong-user session, malformed session ID, missing session and anonymous role claims.
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sb')::text,true);
 if (select count(id) from core.organizations)<>0 then raise exception 'Mismatched session accepted'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','session_id','invalid')::text,true);
 if (select count(id) from core.organizations)<>0 then raise exception 'Malformed session accepted'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated')::text,true);
 if (select count(id) from core.organizations)<>0 then raise exception 'Missing session accepted'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','anon','session_id',f->>'sa')::text,true);
 if (select count(id) from core.organizations)<>0 then raise exception 'Anonymous claim accepted'; end if;
end;
$checks$;

-- Organization scope includes unassigned records; it does not cross organizations.
reset role;
insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,granted_by_membership_id)
select (f->>'a')::uuid,(f->>'ma')::uuid,(f->>'rd')::uuid,'organization',(f->>'ma')::uuid
from (select current_setting('met.rls.fixture')::jsonb f) x;
set local role authenticated;
do $org_scope$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb;
begin
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa')::text,true);
 if (select count(id) from core.departments)<>2 or (select count(id) from core.employees)<>3 or (select count(id) from core.positions)<>2 then raise exception 'Organization scope failed'; end if;
end;
$org_scope$;
reset role;
update identity.role_grants set revoked_at=clock_timestamp()
where membership_id=(current_setting('met.rls.fixture')::jsonb->>'ma')::uuid
and role_id=(current_setting('met.rls.fixture')::jsonb->>'rd')::uuid and scope_type='organization';
update core.departments set active=false where id=(current_setting('met.rls.fixture')::jsonb->>'da')::uuid;
set local role authenticated;
do $inactive_dept$
begin
 if (select count(id) from core.departments)<>0 or (select count(id) from core.positions)<>0 or (select count(id) from core.employees)<>1 then raise exception 'Inactive department scope still grants reads or self access lost'; end if;
end;
$inactive_dept$;
reset role;
update core.departments set active=true where id=(current_setting('met.rls.fixture')::jsonb->>'da')::uuid;

-- Live revocation/deactivation tested with same synthetic claims, no token refresh.
reset role;
update identity.role_grants set revoked_at=clock_timestamp() where id=(current_setting('met.rls.fixture')::jsonb->>'g')::uuid;
set local role authenticated;
do $revoked$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb;
begin
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa')::text,true);
 if (select count(id) from core.departments)<>0 or (select count(id) from core.employees)<>1 then raise exception 'Revoked grant not enforced or self grant lost'; end if;
end;
$revoked$;
reset role;
update identity.roles set active=false where id=(current_setting('met.rls.fixture')::jsonb->>'ri')::uuid;
set local role authenticated;
do $inactive_role$
begin
 if (select count(id) from identity.roles)<>0 or (select count(id) from identity.memberships)<>1 then raise exception 'Inactive role still grants admin'; end if;
end;
$inactive_role$;
reset role;
update identity.memberships set status='suspended' where id=(current_setting('met.rls.fixture')::jsonb->>'ma')::uuid;
set local role authenticated;
do $suspended$
begin
 if (select count(id) from core.organizations)<>0 or (select count(id) from core.employees)<>0 then raise exception 'Suspended membership still grants reads'; end if;
end;
$suspended$;
reset role;
update identity.memberships set status='active' where id=(current_setting('met.rls.fixture')::jsonb->>'ma')::uuid;
update core.organizations set status='inactive' where id=(current_setting('met.rls.fixture')::jsonb->>'a')::uuid;
set local role authenticated;
do $inactive_org$
begin
 if (select count(id) from core.organizations)<>0 then raise exception 'Inactive organization readable'; end if;
end;
$inactive_org$;
reset role;
update core.organizations set status='active' where id=(current_setting('met.rls.fixture')::jsonb->>'a')::uuid;
update identity.user_profiles set status='inactive' where id=(current_setting('met.rls.fixture')::jsonb->>'pa')::uuid;
set local role authenticated;
do $inactive_profile$
begin
 if (select count(id) from core.organizations)<>0 then raise exception 'Inactive profile readable'; end if;
end;
$inactive_profile$;
reset role;
update identity.user_profiles set status='active' where id=(current_setting('met.rls.fixture')::jsonb->>'pa')::uuid;
update auth.users set banned_until=now()+interval '1 day' where id=(current_setting('met.rls.fixture')::jsonb->>'ua')::uuid;
set local role authenticated;
do $banned$
begin
 if (select count(id) from core.organizations)<>0 then raise exception 'Banned provider readable'; end if;
end;
$banned$;
reset role;
update auth.users set banned_until=null where id=(current_setting('met.rls.fixture')::jsonb->>'ua')::uuid;
update auth.sessions set not_after=now()-interval '1 hour' where id=(current_setting('met.rls.fixture')::jsonb->>'sa')::uuid;
set local role authenticated;
do $expired$
begin
 if (select count(id) from core.organizations)<>0 then raise exception 'Expired session readable'; end if;
end;
$expired$;
reset role;
delete from auth.sessions where id=(current_setting('met.rls.fixture')::jsonb->>'sa')::uuid;
set local role authenticated;
do $deleted$
begin
 if (select count(id) from core.organizations)<>0 then raise exception 'Deleted session readable'; end if;
end;
$deleted$;
reset role;

-- Even an explicit current audit grant does not activate audit-table delivery.
-- Session has been deleted; create a fresh synthetic session solely for this test.
do $audit_fixture$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb; a uuid:=(f->>'a')::uuid; m uuid:=(f->>'ma')::uuid;
 r uuid; p uuid; s uuid:=gen_random_uuid();
begin
 insert into auth.sessions(id,user_id,aal,not_after,created_at,updated_at)
 values(s,(f->>'ua')::uuid,'aal2',now()+interval '1 day',now(),now());
 insert into identity.roles(organization_id,code,name) values(a,'audit.reader','Synthetic auditor') returning id into r;
 select id into p from identity.permissions where organization_id=a and code='audit.read';
 insert into identity.role_permissions(organization_id,role_id,permission_id) values(a,r,p);
 insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,granted_by_membership_id) values(a,m,r,'organization',m);
 perform set_config('met.rls.audit_session',s::text,true);
end;
$audit_fixture$;
set local role authenticated;
do $audit_denied$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb;
begin
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',current_setting('met.rls.audit_session'))::text,true);
 if not met_authz.has_permission((f->>'a')::uuid,'audit.read',null) then raise exception 'Explicit audit permission predicate failed'; end if;
 begin
   perform id from platform.audit_events;
   raise exception 'Audit delivery enabled before redaction';
 exception when insufficient_privilege then null; end;
end;
$audit_denied$;
reset role;
update auth.users set email='changed-rls@example.invalid' where id=(current_setting('met.rls.fixture')::jsonb->>'ua')::uuid;
set local role authenticated;
do $email_change$
begin
 if (select count(id) from core.organizations)<>0 then raise exception 'Stale profile email accepted'; end if;
end;
$email_change$;
reset role;
set local role anon;
do $anon$
begin
 begin
   perform id from core.organizations;
   raise exception 'Anonymous table access';
 exception when insufficient_privilege then null; end;
 begin
   perform met_authz.current_membership(null);
   raise exception 'Anonymous helper access';
 exception when insufficient_privilege then null; end;
end;
$anon$;
reset role;

-- Catalog checks cover all canonical tables and application roles.
do $catalog$
declare t record; role_name text; policy_count integer;
begin
 select count(*) into policy_count from pg_catalog.pg_policies where schemaname in ('core','identity','platform') and cmd='SELECT';
 if policy_count<>11 then raise exception 'Expected 11 SELECT policies'; end if;
 if exists(select 1 from pg_catalog.pg_policies where schemaname in ('core','identity','platform') and cmd<>'SELECT') then raise exception 'Unexpected mutation policy'; end if;
 for t in select schemaname,tablename,rowsecurity from pg_catalog.pg_tables where schemaname in ('core','identity','platform','met_integrity') loop
   if not t.rowsecurity then raise exception 'RLS disabled: %.%',t.schemaname,t.tablename; end if;
   foreach role_name in array array['anon','authenticated','service_role'] loop
     if has_table_privilege(role_name,format('%I.%I',t.schemaname,t.tablename),'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
       or has_any_column_privilege(role_name,format('%I.%I',t.schemaname,t.tablename),'INSERT,UPDATE,REFERENCES') then raise exception 'Mutation privilege on %.% for %',t.schemaname,t.tablename,role_name; end if;
     if role_name<>'authenticated' and (has_schema_privilege(role_name,t.schemaname,'USAGE') or has_any_column_privilege(role_name,format('%I.%I',t.schemaname,t.tablename),'SELECT')) then raise exception 'Unexpected anon/service access'; end if;
   end loop;
 end loop;
end;
$catalog$;
rollback;
