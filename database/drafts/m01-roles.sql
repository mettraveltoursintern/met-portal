-- M01.7 draft: scoped role management. Isolated local Supabase only.
-- Apply M01.1–M01.6 first. No production role or permission seeds.
begin;
create view met_api.role_directory with (security_invoker=true,security_barrier=true) as
 select id,organization_id,code,name,active,row_version from identity.roles;
create view met_api.permission_directory with (security_invoker=true,security_barrier=true) as
 select id,organization_id,code,description from identity.permissions;
create view met_api.role_permission_directory with (security_invoker=true,security_barrier=true) as
 select organization_id,role_id,permission_id from identity.role_permissions;
create view met_api.role_grant_directory with (security_invoker=true,security_barrier=true) as
 select id,organization_id,membership_id,role_id,scope_type,department_id,starts_at,ends_at,revoked_at,row_version from identity.role_grants;
revoke all on met_api.role_directory,met_api.permission_directory,met_api.role_permission_directory,met_api.role_grant_directory from public,anon,authenticated,service_role;
grant select on met_api.role_directory,met_api.permission_directory,met_api.role_permission_directory,met_api.role_grant_directory to authenticated;

create schema met_roles;
revoke all on schema met_roles from public,anon,authenticated,service_role;
-- Only foundation permissions supported by reviewed M01 workflows may be
-- delegated through this draft. Future domain migrations extend this list.
-- No arbitrary permission creation, identity administration or audit delegation.
create function met_roles.delegable(p_code text) returns boolean
language sql immutable security invoker set search_path=pg_catalog as $fn$
 select coalesce(p_code in ('profile.read.self','employee.read.self','employee.read.scoped',
 'employee.manage','department.read','department.manage','position.manage'),false)
$fn$;

-- Match a single active source grant for the entire requested interval.
-- Requiring current possession AND duration coverage avoids issuing a grant
-- that extends beyond the actor's presently held authority. No scope inheritance.
-- This does not create cascading delegation; later source revocation requires
-- an approved downstream review. Ordinary grants must have finite expiry.
create function met_roles.covers(p_org uuid,p_actor uuid,p_permission uuid,p_department uuid,p_end timestamptz) returns boolean
language sql stable security invoker set search_path=pg_catalog set row_security=off as $fn$
 select exists(
  select 1 from identity.role_grants g
  join identity.roles r on r.organization_id=g.organization_id and r.id=g.role_id and r.active
  join identity.role_permissions rp on rp.organization_id=r.organization_id and rp.role_id=r.id
  join identity.permissions p on p.organization_id=rp.organization_id and p.id=rp.permission_id
  where g.organization_id=p_org and g.membership_id=p_actor and p.id=p_permission
    and g.revoked_at is null and g.starts_at<=statement_timestamp()
    and (g.ends_at is null or (g.ends_at>statement_timestamp() and g.ends_at>=p_end))
    and (g.scope_type='organization' or (g.scope_type='department' and p_department is not null and g.department_id=p_department))
    and (p_department is null or exists(select 1 from core.departments d where d.organization_id=p_org and d.id=p_department and d.active))
 )
$fn$;

create function met_roles.require_admin(p_org uuid,p_action text) returns uuid
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid;
begin
 perform met_membership.lock_writes();
 actor:=met_authz.current_membership(p_org);
 if actor is null or not met_authz.is_aal2() or not met_authz.has_permission(p_org,p_action,null) then
   raise exception 'Not authorized' using errcode='42501';
 end if;
 return actor;
end;
$fn$;

-- No arbitrary permission, secret, name or free text in success audit details.
-- Final append-only writer and failure handling follow M01.8.
create function met_roles.record_change(p_org uuid,p_actor uuid,p_action text,p_type text,p_id uuid,p_before bigint,p_after bigint,p_request uuid) returns void
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
begin
 if p_request is null then raise exception 'Correlation id required' using errcode='22023'; end if;
 insert into platform.audit_events(organization_id,actor_type,actor_membership_id,action,module,resource_type,resource_id,outcome,redacted_changes,request_correlation_id)
 values(p_org,'membership',p_actor,p_action,'identity',p_type,p_id,'succeeded',jsonb_build_object('revision_before',p_before,'revision_after',p_after),p_request::text);
end;
$fn$;

-- Existing bundle permissions are immutable via these workflows. New bundles
-- must be nonempty, use existing allowlisted permission IDs in the same org,
-- and contain only capabilities the actor currently holds organization-wide.
create function met_roles.create_role(p_org uuid,p_code text,p_name text,p_permissions uuid[],p_request uuid) returns uuid
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid; target uuid; perm record; n integer:=0;
begin
 actor:=met_roles.require_admin(p_org,'identity.role.manage');
 if coalesce(cardinality(p_permissions),0) not between 1 and 50
    or array_position(p_permissions,null) is not null
    or cardinality(p_permissions)<>(select count(distinct x) from unnest(p_permissions) x) then
   raise exception 'Invalid permission bundle' using errcode='22023';
 end if;
 for perm in select id,code from identity.permissions where organization_id=p_org and id=any(p_permissions) loop
   if not met_roles.delegable(perm.code) or not met_authz.has_permission(p_org,perm.code,null) then
     raise exception 'Permission not delegable' using errcode='42501'; end if;
   n:=n+1;
 end loop;
 if n<>cardinality(p_permissions) then raise exception 'Permission unavailable' using errcode='42501'; end if;
 insert into identity.roles(organization_id,code,name) values(p_org,btrim(p_code),btrim(p_name)) returning id into target;
 insert into identity.role_permissions(organization_id,role_id,permission_id)
 select p_org,target,x from unnest(p_permissions) x;
 perform met_roles.record_change(p_org,actor,'identity.role.create','role',target,null,1,p_request);
 return target;
end;
$fn$;

-- Metadata edits or retirement, not permission changes. Protected bundles
-- (identity, audit, future unknown keys) are operator-only. Retirement
-- requires explicit revocation of every open grant first; no reactivation.
create function met_roles.update_role(p_org uuid,p_role uuid,p_expected bigint,p_name text,p_retire boolean,p_request uuid) returns bigint
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid; revision bigint; perm record;
begin
 actor:=met_roles.require_admin(p_org,'identity.role.manage');
 if p_retire is null then raise exception 'Retirement decision required' using errcode='22023'; end if;
 if not exists(select 1 from identity.roles where organization_id=p_org and id=p_role and active and row_version=p_expected) then
  raise exception 'Role unavailable or changed' using errcode='40001'; end if;
 if not exists(select 1 from identity.role_permissions where organization_id=p_org and role_id=p_role) then
  raise exception 'Empty role requires operator review' using errcode='42501'; end if;
 for perm in select p.code from identity.role_permissions rp join identity.permissions p on p.organization_id=rp.organization_id and p.id=rp.permission_id
  where rp.organization_id=p_org and rp.role_id=p_role loop
   if not met_roles.delegable(perm.code) or not met_authz.has_permission(p_org,perm.code,null) then
    raise exception 'Protected role or insufficient authority' using errcode='42501'; end if;
 end loop;
 if p_retire and exists(select 1 from identity.role_grants where organization_id=p_org and role_id=p_role and revoked_at is null) then
  raise exception 'Revoke open grants before retirement' using errcode='23514'; end if;
 update identity.roles set name=btrim(p_name),active=not p_retire where organization_id=p_org and id=p_role and row_version=p_expected and active returning row_version into revision;
 if not found then raise exception 'Role changed' using errcode='40001'; end if;
 perform met_roles.record_change(p_org,actor,case when p_retire then 'identity.role.retire' else 'identity.role.rename' end,'role',p_role,p_expected,revision,p_request);
 return revision;
end;
$fn$;

-- Grant only to a different active member of the same organization.
-- Each bundle permission and grant-management authority must be covered for
-- the requested time window. Immediate, finite grants only in M01.
create function met_roles.grant_role(p_org uuid,p_member uuid,p_role uuid,p_role_version bigint,p_department uuid,p_end timestamptz,p_request uuid) returns uuid
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid; target uuid; perm record; n integer:=0; management_permission uuid;
begin
 actor:=met_roles.require_admin(p_org,'identity.grant.manage');
 if actor=p_member then raise exception 'Self grant prohibited' using errcode='42501'; end if;
 if p_end is null or not isfinite(p_end) or p_end<=clock_timestamp() then
  raise exception 'Finite future expiry required' using errcode='22023'; end if;
 if not exists(select 1 from identity.memberships m join identity.user_profiles p on p.id=m.user_profile_id join auth.users u on u.id=p.auth_user_id
  where m.organization_id=p_org and m.id=p_member and m.status='active' and m.joined_at<=statement_timestamp() and m.ended_at is null
  and p.status='active' and u.email_confirmed_at is not null and not u.is_anonymous and u.deleted_at is null
  and (u.banned_until is null or u.banned_until<=statement_timestamp()) and lower(btrim(p.verified_email))=lower(btrim(u.email))) then
  raise exception 'Target membership unavailable' using errcode='42501'; end if;
 if not exists(select 1 from identity.roles where organization_id=p_org and id=p_role and active and row_version=p_role_version) then
  raise exception 'Role unavailable or changed' using errcode='40001'; end if;
 select id into management_permission from identity.permissions where organization_id=p_org and code='identity.grant.manage';
 if not met_roles.covers(p_org,actor,management_permission,null,p_end) then
  raise exception 'Grant management authority expires before requested grant' using errcode='42501'; end if;
 for perm in select p.id,p.code from identity.role_permissions rp join identity.permissions p on p.organization_id=rp.organization_id and p.id=rp.permission_id
  where rp.organization_id=p_org and rp.role_id=p_role loop
   if not met_roles.delegable(perm.code)
     or (p_department is not null and perm.code in ('profile.read.self','employee.read.self','department.manage'))
     or not met_authz.has_permission(p_org,perm.code,p_department)
     or not met_roles.covers(p_org,actor,perm.id,p_department,p_end) then
      raise exception 'Role exceeds delegated scope or lifetime' using errcode='42501'; end if;
   n:=n+1;
 end loop;
 if n=0 then raise exception 'Empty role unavailable' using errcode='42501'; end if;
 insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,department_id,starts_at,ends_at,granted_by_membership_id)
 values(p_org,p_member,p_role,case when p_department is null then 'organization' else 'department' end,p_department,clock_timestamp(),p_end,actor)
 returning id into target;
 perform met_roles.record_change(p_org,actor,'identity.grant.create','role_grant',target,null,1,p_request);
 return target;
end;
$fn$;

-- Revocation is irreversible. No self-revocation or ordinary revocation of
-- protected permissions. Out-of-scope or inactive department cleanup is operator-only.
create function met_roles.revoke_role(p_org uuid,p_grant uuid,p_expected bigint,p_request uuid) returns bigint
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid; target identity.role_grants%rowtype; perm record; revision bigint; n integer:=0;
begin
 actor:=met_roles.require_admin(p_org,'identity.grant.manage');
 select * into target from identity.role_grants where organization_id=p_org and id=p_grant and revoked_at is null and row_version=p_expected for update;
 if not found then raise exception 'Grant unavailable or changed' using errcode='40001'; end if;
 if target.membership_id=actor then raise exception 'Self revocation requires separate workflow' using errcode='42501'; end if;
 for perm in select p.code from identity.role_permissions rp join identity.permissions p on p.organization_id=rp.organization_id and p.id=rp.permission_id
  where rp.organization_id=p_org and rp.role_id=target.role_id loop
   if not met_roles.delegable(perm.code) or not met_authz.has_permission(p_org,perm.code,target.department_id) then
    raise exception 'Protected or out-of-scope grant' using errcode='42501'; end if;
   n:=n+1;
 end loop;
 if n=0 then raise exception 'Empty bundle requires operator review' using errcode='42501'; end if;
 update identity.role_grants set revoked_at=clock_timestamp() where organization_id=p_org and id=p_grant and row_version=p_expected and revoked_at is null returning row_version into revision;
 if not found then raise exception 'Grant changed' using errcode='40001'; end if;
 perform met_roles.record_change(p_org,actor,'identity.grant.revoke','role_grant',p_grant,p_expected,revision,p_request);
 return revision;
end;
$fn$;
revoke all on all functions in schema met_roles from public,anon,authenticated,service_role;
-- No public mutation RPC or HTTP mutation endpoint. Existing M01.5 privileged
-- membership guard stays in place: ordinary suspension cannot disable an
-- identity administrator. Operator bootstrap/transfer, expiry and recovery
-- still require an approved last-admin procedure. Do not enable writes yet.
commit;
