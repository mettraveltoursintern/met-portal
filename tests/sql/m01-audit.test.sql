-- M01.8 integration candidate. Disposable local Supabase only.
-- Apply M01.1–M01.8 in order; execute earlier suites before later policies.
-- Synthetic fixture copied from M01.3 without its provisional audit insert.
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
  perform set_config('met.rls.fixture',jsonb_build_object('a',a,'b',b,'da',da,'db',db,'dc',dc,'ua',ua,'ub',ub,'ux',ux,
    'sa',sa,'sa1',sa1,'sb',sb,'sx',sx,'ma',ma,'mb',mb,'pa',pa,'ea',ea,'eb',eb,'g',g,'rd',rd,'ri',ri)::text,true);
end;
$fixture$;
do $audit_test$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb;
 a uuid:=(f->>'a')::uuid; b uuid:=(f->>'b')::uuid; ma uuid:=(f->>'ma')::uuid; mb uuid:=(f->>'mb')::uuid;
 ea uuid:=(f->>'ea')::uuid; r uuid; p uuid; e uuid; event_id uuid; c uuid:=gen_random_uuid(); n bigint;
 role_name text; target uuid;
begin
 foreach role_name in array array['anon','authenticated','service_role'] loop
  if has_schema_privilege(role_name,'met_audit','USAGE') or has_function_privilege(role_name,'met_audit.record_success(uuid,uuid,text,text,text,uuid,jsonb,uuid)','EXECUTE')
  or has_table_privilege(role_name,'platform.audit_events','INSERT,UPDATE,DELETE,TRUNCATE') then raise exception 'Audit write privilege exposed'; end if;
 end loop;
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa')::text,true);
 -- Add synthetic approved capability for one authorized real lifecycle call.
 insert into identity.permissions(organization_id,code) values(a,'department.manage') returning id into p;
 insert into identity.role_permissions(organization_id,role_id,permission_id) values(a,(f->>'ri')::uuid,p);
 target:=met_people.save_department(a,null,null,'AUDIT','Synthetic audit dept',null,c);
 select id into event_id from platform.audit_events where organization_id=a and request_correlation_id=c::text;
 if event_id is null or not exists(select 1 from platform.audit_events where id=event_id and actor_membership_id=ma and resource_id=target and action='department.manage' and redacted_changes=jsonb_build_object('revision_before',null,'revision_after',1)) then raise exception 'Shared success writer missing event'; end if;
 begin
  perform met_audit.record_success(a,mb,'department.manage','core','department',target,jsonb_build_object('revision_before',null,'revision_after',1),gen_random_uuid());
  raise exception 'Forged actor accepted';
 exception when insufficient_privilege then null; end;
 begin
  perform met_audit.record_success(a,ma,'department.manage','core','department',target,jsonb_build_object('revision_before',null,'revision_after',1,'email','private@example.invalid'),gen_random_uuid());
  raise exception 'Sensitive extra payload accepted';
 exception when check_violation then null; end;
 begin
  perform met_audit.record_success(a,ma,'unknown.action','core','department',target,jsonb_build_object('revision_before',null,'revision_after',1),gen_random_uuid());
  raise exception 'Unknown action accepted';
 exception when check_violation then null; end;
 begin
  perform met_audit.record_success(a,ma,'department.manage','core','department',(f->>'dc')::uuid,jsonb_build_object('revision_before',null,'revision_after',1),gen_random_uuid());
  raise exception 'Cross-org target accepted';
 exception when check_violation then null; end;
 begin
  perform met_audit.record_success(a,ma,'department.manage','core','department',target,jsonb_build_object('revision_before',null,'revision_after',2),gen_random_uuid());
  raise exception 'Invalid revision accepted';
 exception when check_violation then null; end;
 begin
  perform met_audit.record_success(a,ma,'department.manage','core','department',target,jsonb_build_object('revision_before',null,'revision_after',1),null);
  raise exception 'Null correlation accepted';
 exception when check_violation then null; end;
 begin
  update platform.audit_events set outcome='failed' where id=event_id;
  raise exception 'Audit update succeeded';
 exception when insufficient_privilege then null; end;
 begin
  delete from platform.audit_events where id=event_id;
  raise exception 'Audit deletion succeeded';
 exception when insufficient_privilege then null; end;
 begin
  truncate platform.audit_events;
  raise exception 'Audit truncate succeeded';
 exception when insufficient_privilege then null; end;
 -- Simulate a failed audited write in a subtransaction; both entity and
 -- success event must roll back when audit validation rejects the correlation.
 select count(*) into n from platform.audit_events;
 begin
  perform met_people.save_department(a,null,null,'ROLLBACK','Synthetic rollback',null,null);
  raise exception 'Unaudited write succeeded';
 exception when check_violation then null; end;
 if exists(select 1 from core.departments where organization_id=a and code='ROLLBACK') or (select count(*) from platform.audit_events)<>n then raise exception 'Atomic rollback failed'; end if;
 -- Demonstrate a separate successful rejection recording after rollback.
 perform met_audit.record_rejection(a,'department.manage','core','department','failed',gen_random_uuid());
 perform met_audit.record_rejection(a,'identity.grant.create','identity','role_grant','denied',gen_random_uuid());
 if (select count(*) from platform.audit_events where outcome in ('denied','failed') and resource_id is null)<>2 then raise exception 'Safe rejection missing'; end if;
 begin
  insert into platform.audit_events(organization_id,actor_type,actor_membership_id,action,module,resource_type,resource_id,outcome,redacted_changes,request_correlation_id)
  values(a,'membership',ma,'department.manage','core','department',target,'denied',jsonb_build_object('reason','authorization_denied'),gen_random_uuid()::text);
  raise exception 'Rejected event exposed target';
 exception when check_violation then null; end;
 begin
  perform met_audit.record_rejection(b,'department.manage','core','department','denied',gen_random_uuid());
  raise exception 'Cross-org rejection accepted';
 exception when insufficient_privilege then null; end;
 -- Explicit audit grant is independent from identity admin.
 select id into p from identity.permissions where organization_id=a and code='audit.read';
 insert into identity.roles(organization_id,code,name) values(a,'test.auditor','Synthetic auditor') returning id into r;
 insert into identity.role_permissions(organization_id,role_id,permission_id) values(a,r,p);
 insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,granted_by_membership_id) values(a,mb,r,'organization',ma);
 -- Synthetic second member gets an AAL2 session for read tests.
 update auth.sessions set aal='aal2' where id=(f->>'sb')::uuid;
 -- Create a valid event in B via B's own active membership; no cross-org read.
 perform set_config('request.jwt.claim.sub',f->>'ub',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ub','role','authenticated','aal','aal2','session_id',f->>'sb')::text,true);
 perform met_audit.record_rejection(b,'department.manage','core','department','denied',gen_random_uuid());
end;
$audit_test$;
set local role authenticated;
do $audit_read$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb;
begin
 if (select count(*) from met_api.audit_directory)<>3 then raise exception 'Audit reader scope incorrect'; end if;
 if exists(select 1 from met_api.audit_directory where organization_id<>(f->>'a')::uuid) then raise exception 'Cross-org event exposed'; end if;
 begin
  update platform.audit_events set outcome='failed';
  raise exception 'Auditor write succeeded';
 exception when insufficient_privilege then null; end;
 begin
  perform actor_role_snapshot from platform.audit_events;
  raise exception 'Restricted column readable';
 exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ub','role','authenticated','aal','aal1','session_id',f->>'sb')::text,true);
 if exists(select 1 from met_api.audit_directory) then raise exception 'AAL1 audit read allowed'; end if;
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa')::text,true);
 if exists(select 1 from met_api.audit_directory) then raise exception 'Identity administrator inherited audit read'; end if;
end;
$audit_read$;
reset role;
-- Cross-batch regression: invitation acceptance must succeed with the final
-- M01.8 writer and its live actor check within the SAME SQL statement.
do $accept_audit$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb;
 a uuid:=(f->>'a')::uuid; e uuid; i uuid; m uuid; c uuid:=gen_random_uuid();
begin
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa')::text,true);
 insert into core.employees(organization_id,employee_code,full_name,employment_type,status,work_email)
 values(a,'ACCEPT-AUDIT','Synthetic invitee','test','active','rls-x@example.invalid') returning id into e;
 i:=met_membership.prepare_invitation(a,e,'rls-x@example.invalid',gen_random_uuid());
 perform set_config('request.jwt.claim.sub',f->>'ux',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ux','role','authenticated','aal','aal1','session_id',f->>'sx')::text,true);
 m:=met_membership.accept_invitation(a,i,1,c);
 if not exists(select 1 from platform.audit_events where organization_id=a and actor_membership_id=m and resource_id=i and action='identity.invitation.accept' and request_correlation_id=c::text and outcome='succeeded') then raise exception 'Invitation activation missing atomic audit event'; end if;
 if not exists(select 1 from identity.memberships where organization_id=a and id=m and status='active') then raise exception 'Invitation acceptance not committed within transaction'; end if;
end;
$accept_audit$;
rollback;
