-- Isolated local Supabase only. Apply M01.1–M01.6 after earlier suites.
-- Synthetic fixtures copied from M01.3; all records rolled back.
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
do $people_test$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb;
 a uuid:=(f->>'a')::uuid; b uuid:=(f->>'b')::uuid;
 da uuid:=(f->>'da')::uuid; db uuid:=(f->>'db')::uuid;
 ea uuid:=(f->>'ea')::uuid; eb uuid:=(f->>'eb')::uuid;
 rd uuid:=(f->>'rd')::uuid; ri uuid:=(f->>'ri')::uuid;
 p uuid; pb uuid; p2 uuid; e uuid; x uuid; y uuid; z uuid; line uuid; hidden uuid; dep uuid; permission_id uuid; key text; role_name text;
begin
 foreach role_name in array array['anon','authenticated','service_role'] loop
  if has_schema_privilege(role_name,'met_people','USAGE') or has_function_privilege(role_name,'met_people.save_department(uuid,uuid,bigint,text,text,uuid,uuid)','EXECUTE') then raise exception 'Private write exposed'; end if;
 end loop;
 foreach key in array array['employee.manage','position.manage','department.manage'] loop
  insert into identity.permissions(organization_id,code) values(a,key) returning id into permission_id;
  insert into identity.role_permissions(organization_id,role_id,permission_id)
   values(a,case when key='department.manage' then ri else rd end,permission_id);
 end loop;
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa')::text,true);
 dep:=met_people.save_department(a,null,null,'TEST','Synthetic department',da,gen_random_uuid());
 p:=met_people.save_position(a,null,null,da,'TEST','Synthetic position','test',gen_random_uuid());
 p2:=met_people.save_position(a,null,null,da,'TEST2','Synthetic second position','test',gen_random_uuid());
 e:=met_people.save_employee(a,null,null,'NEW','Synthetic employee',da,'new@example.invalid',null,'test','2027-01-01',null,'active',gen_random_uuid());
 x:=met_people.save_assignment(a,null,null,e,p,'2027-01-01',null,true,gen_random_uuid());
 y:=met_people.save_assignment(a,null,null,e,p2,'2027-01-01',null,false,gen_random_uuid());
 z:=met_people.save_assignment(a,null,null,ea,p,'2027-01-01',null,false,gen_random_uuid());
 line:=met_people.save_reporting_line(a,null,null,x,z,'2027-01-01',null,gen_random_uuid());
 if (select count(*) from core.employee_positions where employee_id=e)<>2 then raise exception 'Multiple positions missing'; end if;
 if exists(select 1 from identity.memberships where employee_id=e) then raise exception 'Employee creation implicitly created login'; end if;
 begin
  perform met_people.save_employee(a,e,99,'NEW','Stale',da,null,null,'test','2027-01-01',null,'active',gen_random_uuid());
  raise exception 'Stale revision accepted';
 exception when serialization_failure then null; end;
 begin
  perform met_people.save_employee(a,e,1,'NEW','Transfer',db,null,null,'test','2027-01-01',null,'active',gen_random_uuid());
  raise exception 'Out-of-scope transfer accepted';
 exception when insufficient_privilege then null; end;
 begin
  perform met_people.save_employee(a,ea,1,'A','Synthetic',da,'changed@example.invalid',null,'test',null,null,'active',gen_random_uuid());
  raise exception 'Linked employee email change accepted';
 exception when check_violation then null; end;
 begin
  perform met_people.save_department(a,dep,1,'TEST','Cycle',dep,gen_random_uuid());
  raise exception 'Department cycle accepted';
 exception when check_violation then null; end;
 begin
  perform met_people.save_assignment(a,null,null,e,p,'2027-02-01',null,false,gen_random_uuid());
  raise exception 'Overlapping assignment accepted';
 exception when check_violation then null; end;
 begin
  perform met_people.save_reporting_line(a,null,null,z,x,'2027-01-01',null,gen_random_uuid());
  raise exception 'Reporting cycle accepted';
 exception when check_violation then null; end;
 begin
  perform met_people.save_assignment(a,x,1,e,p,'2027-01-01','2027-06-01',true,gen_random_uuid());
  raise exception 'Assignment shortened before closing dependent reporting';
 exception when check_violation then null; end;
 perform met_people.save_reporting_line(a,line,1,x,z,'2027-01-01','2027-06-01',gen_random_uuid());
 perform met_people.save_assignment(a,x,1,e,p,'2027-01-01','2027-06-01',true,gen_random_uuid());
 -- A trusted fixture inserts a cross-department reporting edge. A reader of A
 -- must not see the hidden endpoint or that relationship.
 select id into pb from core.positions where organization_id=a and department_id=db limit 1;
 insert into core.employee_positions(organization_id,employee_id,position_id,starts_on)
 values(a,eb,pb,'2027-01-01') returning id into hidden;
 insert into core.reporting_lines(organization_id,subordinate_assignment_id,supervisor_assignment_id,starts_on)
 values(a,z,hidden,'2027-01-01');
 begin
  perform met_people.save_reporting_line(a,null,null,y,hidden,'2027-01-01',null,gen_random_uuid());
  raise exception 'Hidden reporting endpoint accepted';
 exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal1','session_id',f->>'sa1')::text,true);
 begin
  perform met_people.save_position(a,null,null,da,'NO','No MFA','test',gen_random_uuid());
  raise exception 'AAL1 write accepted';
 exception when insufficient_privilege then null; end;
 if (select count(*) from platform.audit_events where organization_id=a and module='core')<>10 then raise exception 'Atomic people audit count incorrect'; end if;
 perform set_config('met.people.fixture',jsonb_build_object('hidden',hidden,'e',e,'x',x,'line',line)::text,true);
end;
$people_test$;
set local role authenticated;
do $people_read$
declare f jsonb:=current_setting('met.rls.fixture')::jsonb; v jsonb:=current_setting('met.people.fixture')::jsonb;
begin
 perform set_config('request.jwt.claim.sub',f->>'ua',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ua','role','authenticated','aal','aal2','session_id',f->>'sa')::text,true);
 if not exists(select 1 from met_api.employee_directory where id=(v->>'e')::uuid) then raise exception 'Scoped employee missing'; end if;
 if exists(select 1 from met_api.employee_assignment_directory where id=(v->>'hidden')::uuid) then raise exception 'Hidden assignment leaked'; end if;
 if (select count(*) from met_api.reporting_directory)<>1 then raise exception 'Reporting scope incorrect'; end if;
 begin
  perform work_email from core.employees;
  raise exception 'Employee email exposed';
 exception when insufficient_privilege then null; end;
 begin
  update core.employee_positions set is_primary=false;
  raise exception 'Direct write succeeded';
 exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claim.sub',f->>'ub',true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',f->>'ub','role','authenticated','aal','aal1','session_id',f->>'sb')::text,true);
 if exists(select 1 from met_api.employee_assignment_directory) or exists(select 1 from met_api.reporting_directory) then raise exception 'Self-only employee read exposed position or reporting'; end if;
end;
$people_read$;
reset role;
rollback;
