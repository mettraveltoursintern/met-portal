-- M01.1 integration checks for disposable local Supabase only.
-- Apply database/drafts/m01-foundation.sql first to empty isolated environment.
-- Run via psql -X -v ON_ERROR_STOP=1; synthetic inserts always rollback.
begin;
do $test$
declare
  a uuid; b uuid; da uuid; db uuid; p1 uuid; p2 uuid; emp uuid;
  u uuid; m uuid; r uuid; perm uuid; asg1 uuid; asg2 uuid;
  tab record; actor_role text; n integer;
begin
  select count(*) into n from pg_catalog.pg_tables where schemaname in ('core','identity','platform');
  if n <> 15 then raise exception 'Expected 15 canonical tables, found %',n; end if;
  for tab in select schemaname,tablename,rowsecurity from pg_catalog.pg_tables where schemaname in ('core','identity','platform') loop
    if not tab.rowsecurity then raise exception 'RLS disabled: %.%',tab.schemaname,tab.tablename; end if;
    foreach actor_role in array array['anon','authenticated','service_role'] loop
      if pg_catalog.has_schema_privilege(actor_role,tab.schemaname,'USAGE') then
        raise exception 'Unexpected schema usage for % on %',actor_role,tab.schemaname;
      end if;
      if pg_catalog.has_table_privilege(actor_role,pg_catalog.format('%I.%I',tab.schemaname,tab.tablename),'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') then
        raise exception 'Unexpected table privilege for % on %.%',actor_role,tab.schemaname,tab.tablename;
      end if;
    end loop;
    execute pg_catalog.format('select count(*) from %I.%I',tab.schemaname,tab.tablename) into n;
    if n <> 0 then raise exception 'Expected no seeded rows in %.%',tab.schemaname,tab.tablename; end if;
  end loop;

  insert into core.organizations(code,legal_name,display_name) values ('TEST_A','Synthetic A','Synthetic A') returning id into a;
  insert into core.organizations(code,legal_name,display_name) values ('TEST_B','Synthetic B','Synthetic B') returning id into b;
  insert into core.departments(organization_id,code,name) values (a,'OPS','Test Ops') returning id into da;
  insert into core.departments(organization_id,code,name) values (b,'OPS','Test Ops') returning id into db;
  begin
    insert into core.departments(organization_id,code,name) values (a,'OPS','Duplicate');
    raise exception 'Duplicate department code accepted';
  exception when unique_violation then null; end;
  begin
    update core.departments set parent_id=db where id=da;
    raise exception 'Cross-organization department parent accepted';
  exception when foreign_key_violation then null; end;
  begin
    update core.departments set parent_id=da where id=da;
    raise exception 'Self-parent department accepted';
  exception when check_violation then null; end;

  insert into core.positions(organization_id,department_id,code,title) values (a,da,'P1','Test position 1') returning id into p1;
  insert into core.positions(organization_id,department_id,code,title) values (a,da,'P2','Test position 2') returning id into p2;
  begin
    insert into core.positions(organization_id,department_id,code,title) values (a,db,'BAD','Bad position');
    raise exception 'Cross-organization department accepted';
  exception when foreign_key_violation then null; end;
  insert into core.employees(organization_id,employee_code,full_name,primary_department_id,employment_type)
    values(a,'TEST_EMP','Synthetic employee',da,'test') returning id into emp;
  begin
    insert into core.employees(organization_id,employee_code,full_name,employment_type,hired_on,ended_on)
      values(a,'BAD_DATE','Synthetic','test','2027-01-02','2027-01-01');
    raise exception 'Invalid employment interval accepted';
  exception when check_violation then null; end;

  -- No actual Auth user is created; detached inactive profile for constraint checks.
  insert into identity.user_profiles(display_name) values('Synthetic inactive profile') returning id into u;
  begin
    update identity.user_profiles set status='active' where id=u;
    raise exception 'Active unbound profile accepted';
  exception when check_violation then null; end;
  insert into identity.memberships(organization_id,user_profile_id,employee_id) values(a,u,emp) returning id into m;
  begin
    insert into identity.memberships(organization_id,user_profile_id,employee_id) values(b,u,emp);
    raise exception 'Cross-organization membership employee accepted';
  exception when foreign_key_violation then null; end;
  begin
    insert into identity.memberships(organization_id,user_profile_id) values(a,u);
    raise exception 'Duplicate membership accepted';
  exception when unique_violation then null; end;
  begin
    update identity.memberships set status='active' where id=m;
    raise exception 'Active membership without join timestamp accepted';
  exception when check_violation then null; end;

  insert into core.employee_positions(organization_id,employee_id,position_id,starts_on)
    values(a,emp,p1,'2026-12-14') returning id into asg1;
  insert into core.employee_positions(organization_id,employee_id,position_id,starts_on)
    values(a,emp,p2,'2026-12-14') returning id into asg2;
  if (select count(*) from core.employee_positions where employee_id=emp) <> 2 then
    raise exception 'Multiple positions not supported';
  end if;
  begin
    insert into core.reporting_lines(organization_id,subordinate_assignment_id,supervisor_assignment_id,starts_on)
      values(a,asg1,asg1,'2026-12-14');
    raise exception 'Self-reporting assignment accepted';
  exception when check_violation then null; end;

  insert into identity.roles(organization_id,code,name) values(a,'test.role','Synthetic role') returning id into r;
  insert into identity.permissions(organization_id,code) values(a,'test.read') returning id into perm;
  insert into identity.role_permissions(organization_id,role_id,permission_id) values(a,r,perm);
  begin
    insert into identity.role_permissions(organization_id,role_id,permission_id) values(a,r,perm);
    raise exception 'Duplicate role permission accepted';
  exception when unique_violation then null; end;
  insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,granted_by_membership_id)
    values(a,m,r,'organization',m);
  begin
    insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,granted_by_membership_id)
      values(a,m,r,'organization',m);
    raise exception 'Duplicate unrevoked grant accepted';
  exception when unique_violation then null; end;
  begin
    insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,granted_by_membership_id)
      values(a,m,r,'department',m);
    raise exception 'Department grant without department accepted';
  exception when check_violation then null; end;
  begin
    insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,department_id,granted_by_membership_id)
      values(a,m,r,'department',db,m);
    raise exception 'Cross-organization department grant accepted';
  exception when foreign_key_violation then null; end;

  insert into identity.invitations(organization_id,email,expires_at,invited_by_membership_id)
    values(a,'synthetic@example.invalid',now()+interval '1 day',m);
  begin
    insert into identity.invitations(organization_id,email,expires_at,invited_by_membership_id)
      values(a,'SYNTHETIC@example.invalid',now()+interval '1 day',m);
    raise exception 'Duplicate pending email accepted';
  exception when unique_violation then null; end;
  insert into identity.user_preferences(organization_id,membership_id) values(a,m);
  begin
    update identity.user_preferences set preferences='[]'::jsonb where membership_id=m;
    raise exception 'Nonobject preferences accepted';
  exception when check_violation then null; end;
  insert into platform.audit_events(organization_id,actor_type,actor_membership_id,action,module,resource_type,outcome,request_correlation_id)
    values(a,'membership',m,'test.read','test','test','succeeded','synthetic-test');
  begin
    insert into platform.audit_events(organization_id,actor_type,action,module,resource_type,outcome,request_correlation_id)
      values(a,'membership','test.read','test','test','succeeded','synthetic-test');
    raise exception 'Membership actor without membership accepted';
  exception when check_violation then null; end;
  begin
    delete from identity.memberships where id=m;
    raise exception 'Referenced membership deletion accepted';
  exception when foreign_key_violation then null; end;
  raise notice 'M01.1 structural and default-deny checks passed (synthetic transaction will roll back)';
end;
$test$;
rollback;
