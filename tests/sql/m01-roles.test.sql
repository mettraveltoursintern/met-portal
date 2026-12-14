-- Disposable local Supabase only; apply M01.1–M01.7 in order.
-- Simulated gateway claims and synthetic fixture; transaction always rolls back.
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
do $role_test$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb;
 a uuid:=(f->>'a')::uuid; b uuid:=(f->>'b')::uuid;
 ma uuid:=(f->>'ma')::uuid; mb uuid:=(f->>'mb')::uuid;
 da uuid:=(f->>'da')::uuid; db uuid:=(f->>'db')::uuid;
 rd uuid:=(f->>'rd')::uuid; ri uuid:=(f->>'ri')::uuid;
 self_perm uuid; dept_perm uuid; admin_perm uuid; other_perm uuid;
 r uuid; g uuid; dg uuid; admin_grant uuid; v bigint; role_name text;
begin
 foreach role_name in array array['anon','authenticated','service_role'] loop
  if has_schema_privilege(role_name,'met_roles','USAGE') or has_function_privilege(role_name,'met_roles.grant_role(uuid,uuid,uuid,bigint,uuid,timestamptz,uuid)','EXECUTE') then raise exception 'Private role writer exposed'; end if;
 end loop;
 select id into self_perm from identity.permissions where organization_id=a and code='profile.read.self';
 select id into dept_perm from identity.permissions where organization_id=a and code='department.read';
 select id into admin_perm from identity.permissions where organization_id=a and code='identity.grant.manage';
 insert into identity.permissions(organization_id,code) values(b,'profile.read.self') returning id into other_perm;
 select id into admin_grant from identity.role_grants where organization_id=a and membership_id=ma and role_id=ri;
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa')::text,true);
 begin
  perform met_roles.create_role(a,'bad.admin','Bad',array[admin_perm],gen_random_uuid());
  raise exception 'Administrative permission delegated';
 exception when insufficient_privilege then null; end;
 begin
  perform met_roles.create_role(a,'bad.scope','Bad',array[dept_perm],gen_random_uuid());
  raise exception 'Department-only authority created organization bundle';
 exception when insufficient_privilege then null; end;
 begin
  perform met_roles.create_role(a,'bad.org','Bad',array[other_perm],gen_random_uuid());
  raise exception 'Cross-org permission accepted';
 exception when insufficient_privilege then null; end;
 begin
  perform met_roles.create_role(a,'bad.dupe','Bad',array[self_perm,self_perm],gen_random_uuid());
  raise exception 'Duplicate bundle permission accepted';
 exception when invalid_parameter_value then null; end;
 r:=met_roles.create_role(a,'test.self','Synthetic self role',array[self_perm],gen_random_uuid());
 begin
  perform met_roles.grant_role(a,ma,r,1,null,now()+interval '1 day',gen_random_uuid());
  raise exception 'Self grant accepted';
 exception when insufficient_privilege then null; end;
 begin
  perform met_roles.grant_role(a,mb,ri,1,null,now()+interval '1 day',gen_random_uuid());
  raise exception 'Protected role granted';
 exception when insufficient_privilege then null; end;
 begin
  perform met_roles.grant_role(a,mb,r,1,da,now()+interval '1 day',gen_random_uuid());
  raise exception 'Self permission assigned department scope';
 exception when insufficient_privilege then null; end;
 begin
  perform met_roles.grant_role(a,mb,r,1,null,null,gen_random_uuid());
  raise exception 'Unbounded delegation accepted';
 exception when invalid_parameter_value then null; end;
 begin
  perform met_roles.grant_role(a,mb,rd,1,db,now()+interval '1 day',gen_random_uuid());
  raise exception 'Other department grant accepted';
 exception when insufficient_privilege then null; end;
 begin
  perform met_roles.grant_role(a,mb,rd,1,null,now()+interval '1 day',gen_random_uuid());
  raise exception 'Department grant widened to organization';
 exception when insufficient_privilege then null; end;
 begin
  perform met_roles.update_role(a,ri,1,'Retired',true,gen_random_uuid());
  raise exception 'Protected admin role retired';
 exception when insufficient_privilege then null; end;
 begin
  perform met_roles.revoke_role(a,admin_grant,1,gen_random_uuid());
  raise exception 'Admin revoked own grant';
 exception when insufficient_privilege then null; end;
 -- Replace actor's synthetic department grant with a finite one using owner fixture.
 update identity.role_grants set revoked_at=clock_timestamp() where id=(f->>'g')::uuid;
 insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,department_id,ends_at,granted_by_membership_id)
 values(a,ma,rd,'department',da,now()+interval '2 days',ma);
 begin
  perform met_roles.grant_role(a,mb,rd,1,da,now()+interval '3 days',gen_random_uuid());
  raise exception 'Delegated lifetime exceeded authority';
 exception when insufficient_privilege then null; end;
 dg:=met_roles.grant_role(a,mb,rd,1,da,now()+interval '1 day',gen_random_uuid());
 g:=met_roles.grant_role(a,mb,r,1,null,now()+interval '1 day',gen_random_uuid());
 begin
  perform met_roles.update_role(a,r,1,'Retired',true,gen_random_uuid());
  raise exception 'Role retired with open grant';
 exception when check_violation then null; end;
 v:=met_roles.update_role(a,r,1,'Renamed',false,gen_random_uuid());
 if v<>2 then raise exception 'Role revision not updated'; end if;
 begin
  perform met_roles.grant_role(a,mb,r,1,null,now()+interval '1 day',gen_random_uuid());
  raise exception 'Stale role revision accepted';
 exception when serialization_failure then null; end;
 v:=met_roles.revoke_role(a,g,1,gen_random_uuid());
 if v<>2 then raise exception 'Revocation revision not updated'; end if;
 begin
  perform met_roles.revoke_role(a,g,1,gen_random_uuid());
  raise exception 'Revocation replay accepted';
 exception when serialization_failure then null; end;
 v:=met_roles.update_role(a,r,2,'Retired',true,gen_random_uuid());
 if v<>3 or (select active from identity.roles where id=r) then raise exception 'Role retirement failed'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal1','session_id',f->>'sa1')::text,true);
 begin
  perform met_roles.revoke_role(a,dg,1,gen_random_uuid());
  raise exception 'AAL1 role mutation accepted';
 exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa')::text,true);
 if (select count(*) from platform.audit_events where organization_id=a and action in ('identity.role.create','identity.role.rename','identity.role.retire','identity.grant.create','identity.grant.revoke'))<>6 then raise exception 'Audit transition count incorrect'; end if;
 perform set_config('met.roles.fixture',jsonb_build_object('dg',dg)::text,true);
end;
$role_test$;
set local role authenticated;
do $role_read$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb;
begin
 if (select count(*) from met_api.role_directory)<>6 then raise exception 'Admin role catalog missing or cross-org'; end if;
 if not exists(select 1 from met_api.role_grant_directory where id=(current_setting('met.roles.fixture')::jsonb->>'dg')::uuid) then raise exception 'Authorized grant not readable'; end if;
 begin
  update identity.roles set active=false;
  raise exception 'Direct role write permitted';
 exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claim.sub',f->>'ub',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ub','role','authenticated','aal','aal1','session_id',f->>'sb')::text,true);
 if exists(select 1 from met_api.role_directory) or exists(select 1 from met_api.permission_directory) or exists(select 1 from met_api.role_grant_directory) then raise exception 'Ordinary member catalog leak'; end if;
 if not met_authz.has_permission((f->>'a')::uuid,'department.read',(f->>'da')::uuid) or met_authz.has_permission((f->>'a')::uuid,'department.read',(f->>'db')::uuid) then raise exception 'Delegated scope incorrect'; end if;
end;
$role_read$;
reset role;
rollback;
