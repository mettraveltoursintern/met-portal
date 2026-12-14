-- M01.3 review candidate: read-only scoped RLS. Apply M01.1 and M01.2 first.
-- Isolated test database ONLY. Do not expose schemas in Data API or deploy.
begin;
do $pre$
begin
  if pg_catalog.to_regclass('met_integrity.relationship_guard') is null then
    raise exception 'M01.2 required';
  end if;
  if pg_catalog.to_regclass('auth.sessions') is null or pg_catalog.to_regprocedure('auth.uid()') is null
    or pg_catalog.to_regprocedure('auth.jwt()') is null then
    raise exception 'Supabase Auth schema required';
  end if;
  if exists(
    select 1 from (values ('sessions','id'),('sessions','user_id'),('sessions','not_after'),('sessions','aal'),
      ('users','id'),('users','email'),('users','email_confirmed_at'),('users','is_anonymous'),('users','deleted_at'),('users','banned_until')) v(table_name,column_name)
    where not exists(select 1 from information_schema.columns c where c.table_schema='auth' and c.table_name=v.table_name and c.column_name=v.column_name)
  ) then raise exception 'Unexpected provider Auth columns; review before proceeding'; end if;
  if exists(select 1 from pg_catalog.pg_policy p join pg_catalog.pg_class c on c.oid=p.polrelid
    join pg_catalog.pg_namespace n on n.oid=c.relnamespace where n.nspname in ('core','identity','platform')) then
    raise exception 'Existing canonical policies found; review before applying';
  end if;
end;
$pre$;

create schema met_authz;
revoke all on schema met_authz from public,anon,authenticated,service_role;
-- Narrow SECURITY DEFINER lookup helpers are necessary to avoid recursive RLS
-- on identity/membership/role tables. Owner must be trusted migration role with
-- complete visibility; row_security=off makes insufficient visibility fail.
-- Never add met_authz to exposed schemas or allow users to create functions.
-- Auth claims are assumed verified by Supabase gateway, not by SQL itself.
create function met_authz.session_actor() returns uuid
language sql stable security definer set search_path=pg_catalog set row_security=off as $fn$
 select u.id
 from auth.users u
 join auth.sessions s on s.user_id=u.id
 where u.id=(select auth.uid())
   and (select auth.jwt()->>'sub')=u.id::text
   and (select auth.jwt()->>'role')='authenticated'
   and s.id=case when (select auth.jwt()->>'session_id') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       then (select auth.jwt()->>'session_id')::uuid else null end
   and (s.not_after is null or s.not_after>statement_timestamp())
   and u.email_confirmed_at is not null and not u.is_anonymous
   and u.deleted_at is null and (u.banned_until is null or u.banned_until<=statement_timestamp())
$fn$;

create function met_authz.is_aal2() returns boolean
language sql stable security definer set search_path=pg_catalog set row_security=off as $fn$
 select coalesce((select auth.jwt()->>'aal')='aal2' and exists (
   select 1 from auth.sessions s
   where s.user_id=met_authz.session_actor()
     and s.id=case when (select auth.jwt()->>'session_id') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then (select auth.jwt()->>'session_id')::uuid else null end
     and s.aal::text='aal2'
 ),false)
$fn$;

create function met_authz.current_membership(p_org uuid) returns uuid
language sql stable security definer set search_path=pg_catalog set row_security=off as $fn$
 select m.id
 from identity.memberships m
 join identity.user_profiles p on p.id=m.user_profile_id
 join auth.users u on u.id=p.auth_user_id
 join core.organizations o on o.id=m.organization_id
 where m.organization_id=p_org and p.auth_user_id=met_authz.session_actor()
   and m.status='active' and m.joined_at<=statement_timestamp() and m.ended_at is null
   and p.status='active' and o.status='active'
   and lower(btrim(p.verified_email))=lower(btrim(u.email))
$fn$;

-- Exact action and scope. A department grant never matches NULL (organization
-- scope), another department, or an inactive department. No inheritance.
-- Organization grants may address an active department, or unassigned scope
-- when the domain policy explicitly supplies NULL.
create function met_authz.has_permission(p_org uuid,p_action text,p_department uuid default null) returns boolean
language sql stable security definer set search_path=pg_catalog set row_security=off as $fn$
 select coalesce(p_action is not null
   and (p_action not like 'identity.%' and p_action<>'audit.read' or met_authz.is_aal2())
   and (p_department is null or exists (
     select 1 from core.departments d where d.organization_id=p_org and d.id=p_department and d.active
   ))
   and exists (
     select 1 from identity.role_grants g
     join identity.roles r on r.organization_id=g.organization_id and r.id=g.role_id and r.active
     join identity.role_permissions rp on rp.organization_id=r.organization_id and rp.role_id=r.id
     join identity.permissions p on p.organization_id=rp.organization_id and p.id=rp.permission_id
     where g.organization_id=p_org and g.membership_id=met_authz.current_membership(p_org)
       and g.revoked_at is null and g.starts_at<=statement_timestamp()
       and (g.ends_at is null or g.ends_at>statement_timestamp())
       and p.code=p_action
       and (g.scope_type='organization' or (g.scope_type='department' and p_department is not null and g.department_id=p_department))
   ),false)
$fn$;

create function met_authz.own_employee(p_org uuid,p_employee uuid) returns boolean
language sql stable security definer set search_path=pg_catalog set row_security=off as $fn$
 select exists (
   select 1 from identity.memberships m where m.organization_id=p_org
     and m.id=met_authz.current_membership(p_org) and m.employee_id=p_employee
 )
$fn$;

-- Profile self-read is restricted to the verified user's own profile with
-- an explicit organization-scoped profile.read.self grant in an active membership.
create function met_authz.own_profile(p_profile uuid) returns boolean
language sql stable security definer set search_path=pg_catalog set row_security=off as $fn$
 select exists (
   select 1 from identity.user_profiles p
   join identity.memberships m on m.user_profile_id=p.id
   where p.id=p_profile and p.auth_user_id=met_authz.session_actor()
     and m.id=met_authz.current_membership(m.organization_id)
     and met_authz.has_permission(m.organization_id,'profile.read.self',null)
 )
$fn$;

-- Revoke default EXECUTE; only policy helpers with caller-bound outputs are
-- callable by authenticated. Session and MFA helpers remain internal.
revoke all on all functions in schema met_authz from public,anon,authenticated,service_role;
grant usage on schema met_authz to authenticated;
grant execute on function met_authz.current_membership(uuid),
 met_authz.has_permission(uuid,text,uuid),met_authz.own_employee(uuid,uuid),
 met_authz.own_profile(uuid) to authenticated;

-- Explicit minimal SELECT projections. No table-level SELECT, no writes.
-- Keep schemas non-exposed; future reviewed API must use narrow DTOs.
grant usage on schema core,identity to authenticated;
grant select(id,code,display_name,timezone,default_currency,status) on core.organizations to authenticated;
grant select(id,organization_id,code,name,parent_id,active,row_version) on core.departments to authenticated;
grant select(id,organization_id,department_id,code,title,active,row_version) on core.positions to authenticated;
grant select(id,organization_id,employee_code,full_name,primary_department_id,status,row_version) on core.employees to authenticated;
grant select(id,display_name,verified_email,status,row_version) on identity.user_profiles to authenticated;
grant select(id,organization_id,user_profile_id,employee_id,status,row_version) on identity.memberships to authenticated;
grant select(id,organization_id,code,name,active,row_version) on identity.roles to authenticated;
grant select(id,organization_id,code,description) on identity.permissions to authenticated;
grant select(organization_id,role_id,permission_id) on identity.role_permissions to authenticated;
grant select(id,organization_id,membership_id,role_id,scope_type,department_id,starts_at,ends_at,revoked_at,row_version) on identity.role_grants to authenticated;
grant select(id,organization_id,email,status,expires_at,accepted_at,row_version) on identity.invitations to authenticated;
-- Preferences payload, assignment history/reporting lines and audit remain completely
-- inaccessible pending field policy, multi-position scope and audit redaction.

-- Minimal active membership discovery is a login prerequisite, not a role grant.
create policy organization_read on core.organizations for select to authenticated
 using (met_authz.current_membership(id) is not null);
create policy department_read on core.departments for select to authenticated
 using (active and met_authz.has_permission(organization_id,'department.read',id));
-- Proposed: department.read grants the safe positions directory for that exact department.
create policy position_read on core.positions for select to authenticated
 using (active and met_authz.has_permission(organization_id,'department.read',department_id));
create policy employee_read on core.employees for select to authenticated
 using (
   (met_authz.own_employee(organization_id,id) and met_authz.has_permission(organization_id,'employee.read.self',null))
   or met_authz.has_permission(organization_id,'employee.read.scoped',primary_department_id)
 );
create policy profile_self_read on identity.user_profiles for select to authenticated
 using (met_authz.own_profile(id));
create policy membership_read on identity.memberships for select to authenticated
 using (id=met_authz.current_membership(organization_id)
   or met_authz.has_permission(organization_id,'identity.membership.manage',null));
create policy role_catalog_read on identity.roles for select to authenticated
 using (met_authz.has_permission(organization_id,'identity.role.manage',null)
   or met_authz.has_permission(organization_id,'identity.grant.manage',null));
create policy permission_catalog_read on identity.permissions for select to authenticated
 using (met_authz.has_permission(organization_id,'identity.role.manage',null)
   or met_authz.has_permission(organization_id,'identity.grant.manage',null));
create policy role_permission_read on identity.role_permissions for select to authenticated
 using (met_authz.has_permission(organization_id,'identity.role.manage',null)
   or met_authz.has_permission(organization_id,'identity.grant.manage',null));
create policy role_grant_read on identity.role_grants for select to authenticated
 using (met_authz.has_permission(organization_id,'identity.grant.manage',null));
create policy invitation_read on identity.invitations for select to authenticated
 using (met_authz.has_permission(organization_id,'identity.invite',null));

-- No INSERT/UPDATE/DELETE policies or privileges; future mutations must be
-- audited, version checked, scope checked and transactional. Do not enable
-- Data API access or route traffic before M01.4–M01.10 validation.
-- Preserve all legacy public tables and functions unchanged.
commit;
