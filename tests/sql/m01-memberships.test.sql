-- Disposable local Supabase ONLY; apply M01.1–M01.5 in order.
-- Fixture shared with M01.3 by copying its synthetic setup. No real users or email.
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
do $test$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb;
 a uuid:=(f->>'a')::uuid; b uuid:=(f->>'b')::uuid;
 ma uuid:=(f->>'ma')::uuid; mb uuid:=(f->>'mb')::uuid;
 e uuid; i uuid; m uuid; v bigint; role_name text;
begin
 foreach role_name in array array['anon','authenticated','service_role'] loop
   if has_schema_privilege(role_name,'met_membership','USAGE') or
      has_function_privilege(role_name,'met_membership.change_status(uuid,uuid,bigint,text,uuid)','EXECUTE')
   then raise exception 'Mutation helper exposed'; end if;
 end loop;
 -- Trusted local test owner simulates already verified gateway claims.
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa')::text,true);
 insert into core.employees(organization_id,employee_code,full_name,employment_type,status,work_email)
 values(a,'NEW','Synthetic new member','test','active','rls-x@example.invalid') returning id into e;
 begin
   perform met_membership.prepare_invitation(a,e,'wrong@example.invalid',gen_random_uuid());
   raise exception 'Mismatched employee email accepted';
 exception when check_violation then null; end;
 i:=met_membership.prepare_invitation(a,e,' RLS-X@example.invalid ',gen_random_uuid());
 begin
   perform met_membership.prepare_invitation(a,e,'rls-x@example.invalid',gen_random_uuid());
   raise exception 'Duplicate invite accepted';
 exception when unique_violation then null; end;
 begin
   perform met_membership.accept_invitation(a,i,1,gen_random_uuid());
   raise exception 'Wrong identity accepted invite';
 exception when insufficient_privilege then null; end;
 begin
   perform met_membership.change_status(a,ma,1,'suspended',gen_random_uuid());
   raise exception 'Self suspension accepted';
 exception when insufficient_privilege then null; end;
 begin
   perform met_membership.change_status(b,mb,1,'suspended',gen_random_uuid());
   raise exception 'Cross-org mutation accepted';
 exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claim.sub',f->>'ux',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ux','role','authenticated','aal','aal1','session_id',f->>'sx')::text,true);
 begin
   perform met_membership.accept_invitation(a,i,99,gen_random_uuid());
   raise exception 'Stale invitation revision accepted';
 exception when check_violation then null; end;
 m:=met_membership.accept_invitation(a,i,1,gen_random_uuid());
 if not exists(select 1 from identity.memberships where id=m and employee_id=e and status='active') then raise exception 'Membership not activated'; end if;
 if exists(select 1 from identity.role_grants where membership_id=m) then raise exception 'Implicit privilege granted'; end if;
 begin
   perform met_membership.accept_invitation(a,i,1,gen_random_uuid());
   raise exception 'Invitation replay accepted';
 exception when check_violation then null; end;
 begin
   perform met_membership.change_status(a,mb,1,'suspended',gen_random_uuid());
   raise exception 'Non-admin mutation accepted';
 exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal1','session_id',f->>'sa1')::text,true);
 begin
   perform met_membership.change_status(a,mb,1,'suspended',gen_random_uuid());
   raise exception 'AAL1 admin mutation accepted';
 exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa')::text,true);
 v:=met_membership.change_status(a,mb,1,'suspended',gen_random_uuid());
 if v<>2 or exists(select 1 from identity.role_grants where organization_id=a and membership_id=mb and revoked_at is null) then raise exception 'Suspension did not revoke grants'; end if;
 v:=met_membership.change_status(a,mb,2,'active',gen_random_uuid());
 if v<>3 or exists(select 1 from identity.role_grants where organization_id=a and membership_id=mb and revoked_at is null) then raise exception 'Reactivation restored grants'; end if;
 v:=met_membership.change_status(a,mb,3,'ended',gen_random_uuid());
 begin
   perform met_membership.change_status(a,mb,4,'active',gen_random_uuid());
   raise exception 'Ended membership reopened';
 exception when check_violation then null; end;
 if (select count(*) from platform.audit_events where organization_id=a and action in ('identity.invitation.prepare','identity.invitation.accept','identity.membership.status'))<>5 then raise exception 'Atomic lifecycle audit events missing'; end if;
end;
$test$;
set local role authenticated;
do $read$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb;
begin
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa')::text,true);
 if (select count(*) from met_api.membership_directory)<>3 then raise exception 'Admin membership directory scope incorrect'; end if;
 if (select count(*) from met_api.invitation_directory)<>2 then raise exception 'Admin invitation directory scope incorrect'; end if;
 perform set_config('request.jwt.claim.sub',f->>'ub',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ub','role','authenticated','aal','aal1','session_id',f->>'sb')::text,true);
 if exists(select 1 from met_api.membership_directory) or exists(select 1 from met_api.invitation_directory) then raise exception 'Nonadmin directory leaked'; end if;
end;
$read$;
reset role;
rollback;
