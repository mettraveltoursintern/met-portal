-- M01.5 isolated review candidate. Apply after M01.1–M01.4 and their tests.
-- Only the narrow read views are granted. All mutation functions remain private
-- and owner-only until M01.7/M01.8 audited API and delegation review.
begin;
create view met_api.membership_access with (security_invoker=true,security_barrier=true) as
 select o.id as organization_id,
 met_authz.has_permission(o.id,'identity.membership.manage',null) as can_manage,
 met_authz.has_permission(o.id,'identity.invite',null) as can_invite
 from core.organizations o where met_authz.current_membership(o.id) is not null;
revoke all on met_api.membership_access from public,anon,authenticated,service_role;
grant select on met_api.membership_access to authenticated;

create view met_api.membership_directory with (security_invoker=true,security_barrier=true) as
 select m.id,m.organization_id,m.employee_id,m.status,m.row_version
 from identity.memberships m
 where met_authz.has_permission(m.organization_id,'identity.membership.manage',null);
create view met_api.invitation_directory with (security_invoker=true,security_barrier=true) as
 select i.id,i.organization_id,i.email,i.status,i.expires_at,i.accepted_at,i.row_version
 from identity.invitations i
 where met_authz.has_permission(i.organization_id,'identity.invite',null);
revoke all on met_api.membership_directory,met_api.invitation_directory from public,anon,authenticated,service_role;
grant select on met_api.membership_directory,met_api.invitation_directory to authenticated;

create schema met_membership;
revoke all on schema met_membership from public,anon,authenticated,service_role;
-- Private serialization row shared by all lifecycle writes. M01.7 role mutations
-- MUST use the same guard before reading/modifying authority, before enabling writes.
create table met_membership.write_guard (
 singleton boolean primary key default true check(singleton),
 revision bigint not null default 1 check(revision>=1)
);
insert into met_membership.write_guard(singleton) values(true);
alter table met_membership.write_guard enable row level security;
revoke all on met_membership.write_guard from public,anon,authenticated,service_role;

create function met_membership.lock_writes() returns void
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
begin
 update met_membership.write_guard set revision=revision+1 where singleton;
 if not found then raise exception 'Membership guard missing'; end if;
end;
$fn$;

-- Preliminary atomic success-event writer. No secrets, emails, free-text or
-- role snapshots. M01.8 must replace/review writer, append-only ACL and failures.
create function met_membership.record_transition(p_org uuid,p_actor uuid,p_action text,p_type text,p_id uuid,p_old text,p_new text,p_request uuid)
returns void language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
begin
 if p_request is null then raise exception 'Correlation id required' using errcode='22023'; end if;
 insert into platform.audit_events(organization_id,actor_type,actor_membership_id,action,module,resource_type,resource_id,outcome,redacted_changes,request_correlation_id)
 values(p_org,'membership',p_actor,p_action,'identity',p_type,p_id,'succeeded',jsonb_build_object('status_before',p_old,'status_after',p_new),p_request::text);
end;
$fn$;

-- Authorize and record an invitation before any future external email delivery.
-- Pending means application authorization only, not email delivered.
create function met_membership.prepare_invitation(p_org uuid,p_employee uuid,p_email text,p_request uuid)
returns uuid language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid; invitation_id uuid; normalized text:=lower(btrim(p_email));
begin
 perform met_membership.lock_writes();
 actor:=met_authz.current_membership(p_org);
 if actor is null or not met_authz.has_permission(p_org,'identity.invite',null) then
   raise exception 'Not authorized' using errcode='42501';
 end if;
 if normalized is null or length(normalized)>254 or normalized !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' then
   raise exception 'Invalid invitation email' using errcode='22023';
 end if;
 -- First implementation supports employee-bound invitations only. HR owns the
 -- work email and employee status. No arbitrary account directory lookup.
 if p_employee is null or not exists (
   select 1 from core.employees e where e.organization_id=p_org and e.id=p_employee
   and e.status in ('active','on_leave') and lower(btrim(e.work_email))=normalized
 ) then raise exception 'Employee not eligible for invitation' using errcode='23514'; end if;
 if exists(select 1 from identity.memberships m where m.organization_id=p_org and m.employee_id=p_employee)
   or exists(select 1 from identity.invitations i where i.organization_id=p_org and i.employee_id=p_employee and i.status='pending') then
   raise exception 'Employee already has membership or pending invitation' using errcode='23505';
 end if;
 insert into identity.invitations(organization_id,email,employee_id,expires_at,invited_by_membership_id)
 values(p_org,normalized,p_employee,clock_timestamp()+interval '48 hours',actor) returning id into invitation_id;
 perform met_membership.record_transition(p_org,actor,'identity.invitation.prepare','invitation',invitation_id,null,'pending',p_request);
 return invitation_id;
end;
$fn$;

-- Accept only by verified provider subject; no actor, email, position or role
-- supplied by client. Invite ID is not a credential. No public RPC/HTTP path.
-- Future invite callback must verify provider token and proof of invitation
-- possession before calling. Existing profiles never silently reassigned.
create function met_membership.accept_invitation(p_org uuid,p_invitation uuid,p_expected bigint,p_request uuid)
returns uuid language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor_user uuid; invite identity.invitations%rowtype; profile_id uuid; membership_id uuid; profile_status text; confirmed_email text; employee_name text;
begin
 perform met_membership.lock_writes();
 actor_user:=met_authz.session_actor();
 if actor_user is null then raise exception 'Not authorized' using errcode='42501'; end if;
 select * into invite from identity.invitations where organization_id=p_org and id=p_invitation for update;
 if not found or invite.status<>'pending' or invite.row_version is distinct from p_expected or invite.expires_at<=clock_timestamp() then
   raise exception 'Invitation unavailable or changed' using errcode='23514';
 end if;
 select lower(btrim(u.email)) into confirmed_email from auth.users u where u.id=actor_user and u.email_confirmed_at is not null;
 if confirmed_email is distinct from lower(btrim(invite.email)) then raise exception 'Not authorized' using errcode='42501'; end if;
 select e.full_name into employee_name from core.employees e where e.organization_id=p_org and e.id=invite.employee_id
   and e.status in ('active','on_leave') and lower(btrim(e.work_email))=confirmed_email;
 if not found then raise exception 'Employee not eligible' using errcode='23514'; end if;
 if not exists(select 1 from core.organizations where id=p_org and status='active') then raise exception 'Organization unavailable' using errcode='23514'; end if;
 select p.id,p.status into profile_id,profile_status from identity.user_profiles p where p.auth_user_id=actor_user for update;
 if found then
   if profile_status<>'active' or not exists(select 1 from identity.user_profiles p where p.id=profile_id and lower(btrim(p.verified_email))=confirmed_email) then
     raise exception 'Profile requires authorized reconciliation' using errcode='23514';
   end if;
 else
   insert into identity.user_profiles(auth_user_id,display_name,verified_email,status)
   values(actor_user,left(employee_name,150),confirmed_email,'active') returning id into profile_id;
 end if;
 -- No existing membership takeover, no grants. Unique constraints protect collisions.
 insert into identity.memberships(organization_id,user_profile_id,employee_id,status,joined_at)
 -- Match the statement-time authorization predicate so the newly activated
 -- membership can be verified by the same-transaction audit trigger.
 values(p_org,profile_id,invite.employee_id,'active',statement_timestamp()) returning id into membership_id;
 update identity.invitations set status='accepted',accepted_membership_id=membership_id where id=invite.id and organization_id=p_org and row_version=p_expected;
 if not found then raise exception 'Invitation changed' using errcode='40001'; end if;
 perform met_membership.record_transition(p_org,membership_id,'identity.invitation.accept','invitation',invite.id,'pending','accepted',p_request);
 return membership_id;
end;
$fn$;

create function met_membership.close_invitation(p_org uuid,p_invitation uuid,p_expected bigint,p_status text,p_request uuid)
returns void language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid;
begin
 perform met_membership.lock_writes();
 actor:=met_authz.current_membership(p_org);
 if actor is null or not met_authz.has_permission(p_org,'identity.invite',null) then raise exception 'Not authorized' using errcode='42501'; end if;
 if p_status is null or p_status not in ('revoked','expired') then raise exception 'Invalid invitation transition' using errcode='22023'; end if;
 update identity.invitations set status=p_status where organization_id=p_org and id=p_invitation and row_version=p_expected and status='pending'
 and (p_status<>'expired' or expires_at<=clock_timestamp());
 if not found then raise exception 'Invitation unavailable or changed' using errcode='23514'; end if;
 perform met_membership.record_transition(p_org,actor,'identity.invitation.close','invitation',p_invitation,'pending',p_status,p_request);
end;
$fn$;

-- Conservative: no self-administration or lifecycle changes to a member with
-- ANY unrevoked identity.* role grant, including future/expired/inactive roles.
-- M01.7 must implement shared-lock last-admin/delegation checks for those targets.
create function met_membership.change_status(p_org uuid,p_member uuid,p_expected bigint,p_status text,p_request uuid)
returns bigint language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare actor uuid; target identity.memberships%rowtype; revision bigint;
begin
 perform met_membership.lock_writes();
 actor:=met_authz.current_membership(p_org);
 if actor is null or actor=p_member or not met_authz.has_permission(p_org,'identity.membership.manage',null) then raise exception 'Not authorized' using errcode='42501'; end if;
 select * into target from identity.memberships where organization_id=p_org and id=p_member for update;
 if not found or target.row_version is distinct from p_expected then raise exception 'Membership unavailable or changed' using errcode='23514'; end if;
 if exists(select 1 from identity.role_grants g join identity.role_permissions rp on rp.organization_id=g.organization_id and rp.role_id=g.role_id
 join identity.permissions p on p.organization_id=rp.organization_id and p.id=rp.permission_id
 where g.organization_id=p_org and g.membership_id=p_member and g.revoked_at is null and p.code like 'identity.%') then
   raise exception 'Privileged target requires separate reviewed administrator workflow' using errcode='42501';
 end if;
 if p_status is null or not ((target.status='active' and p_status in ('suspended','ended')) or (target.status='suspended' and p_status in ('active','ended')) or (target.status='invited' and p_status='ended')) then
   raise exception 'Invalid membership transition' using errcode='23514';
 end if;
 -- Suspend/end revoke all grants, including future grants. Resume does not
 -- restore prior grants and requires a separate approved grant workflow.
 if p_status in ('suspended','ended') then
   update identity.role_grants set revoked_at=clock_timestamp() where organization_id=p_org and membership_id=p_member and revoked_at is null;
 elsif p_status='active' then
   if target.employee_id is not null and not exists(select 1 from core.employees e where e.organization_id=p_org and e.id=target.employee_id and e.status in ('active','on_leave')) then
     raise exception 'Employee not eligible' using errcode='23514';
   end if;
   if exists(select 1 from identity.role_grants g where g.organization_id=p_org and g.membership_id=p_member and g.revoked_at is null) then
     raise exception 'Review grants before reactivation' using errcode='23514';
   end if;
 end if;
 update identity.memberships set status=p_status,ended_at=case when p_status='ended' then clock_timestamp() else null end
 where organization_id=p_org and id=p_member and row_version=p_expected returning row_version into revision;
 if not found then raise exception 'Membership changed' using errcode='40001'; end if;
 perform met_membership.record_transition(p_org,actor,'identity.membership.status','membership',p_member,target.status,p_status,p_request);
 return revision;
end;
$fn$;

revoke all on all functions in schema met_membership from public,anon,authenticated,service_role;
alter default privileges in schema met_membership revoke all on tables from public,anon,authenticated,service_role;
-- No public write endpoints or provider admin calls. No actual email or session
-- revocation performed; organization-scoped access is denied on subsequent reads.
commit;
