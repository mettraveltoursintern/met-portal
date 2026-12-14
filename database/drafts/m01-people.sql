-- M01.6 review draft. Isolated local Supabase only, after M01.1–M01.5.
begin;
-- The existing employee and position SELECT policies are the scope boundary.
-- Each assignment requires both its employee and position to be visible.
grant select(id,organization_id,employee_id,position_id,starts_on,ends_on,is_primary,row_version) on core.employee_positions to authenticated;
grant select(id,organization_id,subordinate_assignment_id,supervisor_assignment_id,starts_on,ends_on,row_version) on core.reporting_lines to authenticated;
create policy employee_position_read on core.employee_positions for select to authenticated using (
 exists(select 1 from core.employees e where e.organization_id=employee_positions.organization_id and e.id=employee_positions.employee_id)
 and exists(select 1 from core.positions p where p.organization_id=employee_positions.organization_id and p.id=employee_positions.position_id)
);
create policy reporting_line_read on core.reporting_lines for select to authenticated using (
 exists(select 1 from core.employee_positions a where a.organization_id=reporting_lines.organization_id and a.id=reporting_lines.subordinate_assignment_id)
 and exists(select 1 from core.employee_positions a where a.organization_id=reporting_lines.organization_id and a.id=reporting_lines.supervisor_assignment_id)
);
create view met_api.employee_directory with (security_invoker=true,security_barrier=true) as
 select id,organization_id,employee_code,full_name,primary_department_id,status,row_version from core.employees;
create view met_api.department_directory with (security_invoker=true,security_barrier=true) as
 select id,organization_id,code,name,active,row_version from core.departments;
create view met_api.position_directory with (security_invoker=true,security_barrier=true) as
 select id,organization_id,department_id,code,title,active,row_version from core.positions;
create view met_api.employee_assignment_directory with (security_invoker=true,security_barrier=true) as
 select id,organization_id,employee_id,position_id,starts_on,ends_on,is_primary,row_version from core.employee_positions;
create view met_api.reporting_directory with (security_invoker=true,security_barrier=true) as
 select id,organization_id,subordinate_assignment_id,supervisor_assignment_id,starts_on,ends_on,row_version from core.reporting_lines;
revoke all on met_api.employee_directory,met_api.department_directory,met_api.position_directory,met_api.employee_assignment_directory,met_api.reporting_directory from public,anon,authenticated,service_role;
grant select on met_api.employee_directory,met_api.department_directory,met_api.position_directory,met_api.employee_assignment_directory,met_api.reporting_directory to authenticated;

create schema met_people;
revoke all on schema met_people from public,anon,authenticated,service_role;
-- Always acquire identity guard first, then graph guard. All future authority
-- and employee/position writes must follow this order; no network calls while locked.
create function met_people.lock_writes() returns void
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
begin
 perform met_membership.lock_writes();
 update met_integrity.relationship_guard set revision=revision+1 where singleton;
 if not found then raise exception 'Relationship guard unavailable'; end if;
end;
$fn$;
create function met_people.require_permission(p_org uuid,p_action text,p_department uuid) returns uuid
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid;
begin
 actor:=met_authz.current_membership(p_org);
 if actor is null or not met_authz.is_aal2() or not met_authz.has_permission(p_org,p_action,p_department)
 then raise exception 'Not authorized' using errcode='42501'; end if;
 return actor;
end;
$fn$;
-- Private provisional success audit; no names, contact fields or free text.
create function met_people.record_change(p_org uuid,p_actor uuid,p_action text,p_type text,p_id uuid,p_before bigint,p_after bigint,p_request uuid) returns void
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
begin
 if p_request is null then raise exception 'Correlation id required' using errcode='22023'; end if;
 insert into platform.audit_events(organization_id,actor_type,actor_membership_id,action,module,resource_type,resource_id,outcome,redacted_changes,request_correlation_id)
 values(p_org,'membership',p_actor,p_action,'core',p_type,p_id,'succeeded',jsonb_build_object('revision_before',p_before,'revision_after',p_after),p_request::text);
end;
$fn$;

-- Create/update employee. No implicit membership, role grant, leave entitlement,
-- document, candidate hire or inventory offboarding. Those are domain workflows.
create function met_people.save_employee(p_org uuid,p_id uuid,p_expected bigint,p_code text,p_name text,p_department uuid,p_email text,p_phone text,p_employment text,p_hired date,p_ended date,p_status text,p_request uuid)
returns uuid language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid; old_row core.employees%rowtype; target uuid; revision bigint; email_value text:=nullif(lower(btrim(p_email)),'');
begin
 perform met_people.lock_writes();
 actor:=met_people.require_permission(p_org,'employee.manage',p_department);
 if email_value is not null and (length(email_value)>254 or email_value !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$') then
   raise exception 'Invalid work email' using errcode='22023'; end if;
 if p_status is null or p_status not in ('active','inactive','on_leave','ended') or (p_status='ended' and p_ended is null) or (p_status in ('active','on_leave') and p_ended is not null) then
   raise exception 'Invalid employee lifecycle fields' using errcode='23514'; end if;
 if p_id is null then
   if p_expected is not null then raise exception 'Unexpected revision for new employee' using errcode='22023'; end if;
   insert into core.employees(organization_id,employee_code,full_name,primary_department_id,work_email,work_phone,employment_type,hired_on,ended_on,status)
   values(p_org,btrim(p_code),btrim(p_name),p_department,email_value,nullif(btrim(p_phone),''),btrim(p_employment),p_hired,p_ended,p_status)
   returning id,row_version into target,revision;
 else
   select * into old_row from core.employees where organization_id=p_org and id=p_id for update;
   if not found then raise exception 'Employee unavailable' using errcode='42501'; end if;
   perform met_people.require_permission(p_org,'employee.manage',old_row.primary_department_id);
   if old_row.row_version is distinct from p_expected then raise exception 'Employee changed' using errcode='40001'; end if;
   if old_row.status='ended' and p_status<>'ended' then raise exception 'Rehire requires separate workflow' using errcode='23514'; end if;
   -- Sensitive identity changes must be reconciled explicitly with identity owners.
   if (old_row.work_email is distinct from email_value or p_status in ('inactive','ended'))
      and (exists(select 1 from identity.memberships m where m.organization_id=p_org and m.employee_id=p_id and m.status<>'ended')
        or exists(select 1 from identity.invitations i where i.organization_id=p_org and i.employee_id=p_id and i.status='pending'))
   then raise exception 'Resolve membership and pending invitations before employee identity change' using errcode='23514'; end if;
   if old_row.primary_department_id is distinct from p_department and exists(
     select 1 from identity.memberships m join identity.role_grants g on g.organization_id=m.organization_id and g.membership_id=m.id
     where m.organization_id=p_org and m.employee_id=p_id and g.revoked_at is null
   ) then raise exception 'Review access grants before department transfer' using errcode='23514'; end if;
   update core.employees set employee_code=btrim(p_code),full_name=btrim(p_name),primary_department_id=p_department,
    work_email=email_value,work_phone=nullif(btrim(p_phone),''),employment_type=btrim(p_employment),hired_on=p_hired,ended_on=p_ended,status=p_status
    where organization_id=p_org and id=p_id and row_version=p_expected returning id,row_version into target,revision;
 end if;
 if target is null then raise exception 'Employee changed' using errcode='40001'; end if;
 perform met_people.record_change(p_org,actor,'employee.manage','employee',target,p_expected,revision,p_request);
 return target;
end;
$fn$;

-- Department administration deliberately organization-wide. Deactivation is
-- deferred because it affects active scopes and requires cross-domain review.
create function met_people.save_department(p_org uuid,p_id uuid,p_expected bigint,p_code text,p_name text,p_parent uuid,p_request uuid)
returns uuid language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid; target uuid; revision bigint;
begin
 perform met_people.lock_writes();
 actor:=met_people.require_permission(p_org,'department.manage',null);
 if p_parent is not null and not exists(select 1 from core.departments where organization_id=p_org and id=p_parent and active) then
  raise exception 'Parent department unavailable' using errcode='23514'; end if;
 if p_id is null and p_expected is null then
  insert into core.departments(organization_id,code,name,parent_id) values(p_org,btrim(p_code),btrim(p_name),p_parent)
   returning id,row_version into target,revision;
 elsif p_id is not null and p_expected is not null then
  update core.departments set code=btrim(p_code),name=btrim(p_name),parent_id=p_parent where organization_id=p_org and id=p_id and row_version=p_expected and active returning id,row_version into target,revision;
 end if;
 if target is null then raise exception 'Department unavailable or changed' using errcode='40001'; end if;
 perform met_people.record_change(p_org,actor,'department.manage','department',target,p_expected,revision,p_request);
 return target;
end;
$fn$;

-- Department of an existing position is immutable in this workflow: create a
-- replacement and close/reassign effective-dated assignments instead.
create function met_people.save_position(p_org uuid,p_id uuid,p_expected bigint,p_department uuid,p_code text,p_title text,p_employment text,p_request uuid)
returns uuid language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid; target uuid; revision bigint;
begin
 perform met_people.lock_writes();
 if p_department is null then raise exception 'Department required' using errcode='22023'; end if;
 actor:=met_people.require_permission(p_org,'position.manage',p_department);
 if p_id is null and p_expected is null then
   insert into core.positions(organization_id,department_id,code,title,employment_type)
   values(p_org,p_department,btrim(p_code),btrim(p_title),nullif(btrim(p_employment),'')) returning id,row_version into target,revision;
 elsif p_id is not null and p_expected is not null then
   update core.positions set code=btrim(p_code),title=btrim(p_title),employment_type=nullif(btrim(p_employment),'')
   where organization_id=p_org and department_id=p_department and id=p_id and row_version=p_expected and active returning id,row_version into target,revision;
 end if;
 if target is null then raise exception 'Position unavailable or changed' using errcode='40001'; end if;
 perform met_people.record_change(p_org,actor,'position.manage','position',target,p_expected,revision,p_request);
 return target;
end;
$fn$;

-- Both employee's primary department and position's department require explicit
-- employee.manage / position.manage respectively. No role grants created.
create function met_people.save_assignment(p_org uuid,p_id uuid,p_expected bigint,p_employee uuid,p_position uuid,p_start date,p_end date,p_primary boolean,p_request uuid)
returns uuid language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid; ed uuid; pd uuid; target uuid; revision bigint;
begin
 perform met_people.lock_writes();
 select primary_department_id into ed from core.employees where organization_id=p_org and id=p_employee and status in ('active','on_leave');
 if not found then raise exception 'Employee unavailable' using errcode='42501'; end if;
 select department_id into pd from core.positions where organization_id=p_org and id=p_position and active;
 if not found then raise exception 'Position unavailable' using errcode='42501'; end if;
 actor:=met_people.require_permission(p_org,'employee.manage',ed);
 perform met_people.require_permission(p_org,'position.manage',pd);
 if p_id is null and p_expected is null then
   insert into core.employee_positions(organization_id,employee_id,position_id,starts_on,ends_on,is_primary)
   values(p_org,p_employee,p_position,p_start,p_end,p_primary) returning id,row_version into target,revision;
 elsif p_id is not null and p_expected is not null then
   -- Existing start and endpoints immutable; end dates may be shortened only.
   update core.employee_positions set ends_on=p_end,is_primary=p_primary where organization_id=p_org and id=p_id and employee_id=p_employee
   and position_id=p_position and starts_on=p_start and row_version=p_expected and (ends_on is null or (p_end is not null and p_end<=ends_on))
   returning id,row_version into target,revision;
 end if;
 if target is null then raise exception 'Assignment unavailable or changed' using errcode='40001'; end if;
 perform met_people.record_change(p_org,actor,'employee.position.manage','employee_position',target,p_expected,revision,p_request);
 return target;
end;
$fn$;

-- Reporting endpoints require both employee and position scopes on both sides.
-- M01.2 validates temporal cycles and interval containment.
create function met_people.save_reporting_line(p_org uuid,p_id uuid,p_expected bigint,p_subordinate uuid,p_supervisor uuid,p_start date,p_end date,p_request uuid)
returns uuid language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid; endpoint record; n integer:=0; target uuid; revision bigint;
begin
 perform met_people.lock_writes();
 for endpoint in select e.primary_department_id ed,p.department_id pd from core.employee_positions a
  join core.employees e on e.organization_id=a.organization_id and e.id=a.employee_id
  join core.positions p on p.organization_id=a.organization_id and p.id=a.position_id
  where a.organization_id=p_org and a.id in (p_subordinate,p_supervisor) and e.status in ('active','on_leave') and p.active
 loop
  actor:=met_people.require_permission(p_org,'employee.manage',endpoint.ed);
  perform met_people.require_permission(p_org,'position.manage',endpoint.pd);
  n:=n+1;
 end loop;
 if n<>2 then raise exception 'Reporting endpoints unavailable' using errcode='42501'; end if;
 if p_id is null and p_expected is null then
  insert into core.reporting_lines(organization_id,subordinate_assignment_id,supervisor_assignment_id,starts_on,ends_on)
  values(p_org,p_subordinate,p_supervisor,p_start,p_end) returning id,row_version into target,revision;
 elsif p_id is not null and p_expected is not null then
  update core.reporting_lines set ends_on=p_end where organization_id=p_org and id=p_id and subordinate_assignment_id=p_subordinate and supervisor_assignment_id=p_supervisor
  and starts_on=p_start and row_version=p_expected and (ends_on is null or (p_end is not null and p_end<=ends_on)) returning id,row_version into target,revision;
 end if;
 if target is null then raise exception 'Reporting line unavailable or changed' using errcode='40001'; end if;
 perform met_people.record_change(p_org,actor,'employee.reporting.manage','reporting_line',target,p_expected,revision,p_request);
 return target;
end;
$fn$;
revoke all on all functions in schema met_people from public,anon,authenticated,service_role;
-- No client write grants or RPC. No production schema change.
commit;
