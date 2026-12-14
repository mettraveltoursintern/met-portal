-- M01.8 review draft. Disposable local database only, after M01.1–M01.7 tests.
begin;
do $pre$
begin
 if exists(select 1 from platform.audit_events) then raise exception 'Existing audit records require explicit reconciliation; stop'; end if;
end;
$pre$;
create schema met_audit;
revoke all on schema met_audit from public,anon,authenticated,service_role;

-- Closed foundation event vocabulary. New domains extend this by reviewed migration.
create function met_audit.event_kind(p_action text,p_module text,p_type text) returns text
language sql immutable security invoker set search_path=pg_catalog as $fn$
 select case
 when (p_action,p_module,p_type) in (
 ('identity.invitation.prepare','identity','invitation'),
 ('identity.invitation.accept','identity','invitation'),
 ('identity.invitation.close','identity','invitation'),
 ('identity.membership.status','identity','membership')) then 'status'
 when (p_action,p_module,p_type) in (
 ('employee.manage','core','employee'),('department.manage','core','department'),
 ('position.manage','core','position'),('employee.position.manage','core','employee_position'),
 ('employee.reporting.manage','core','reporting_line'),
 ('identity.role.create','identity','role'),('identity.role.rename','identity','role'),
 ('identity.role.retire','identity','role'),('identity.grant.create','identity','role_grant'),
 ('identity.grant.revoke','identity','role_grant')) then 'revision'
 else null end
$fn$;

-- Validate all new inserts, including trusted direct inserts. No raw JSON,
-- caller-supplied actor role snapshots, provider IDs, email or arbitrary text.
-- Only current verified active member events in M01. System/operator and
-- unaffiliated security events need separate approved provenance/retention.
create function met_audit.validate_insert() returns trigger
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare kind text; actor uuid; old_status text; new_status text; before_rev numeric; after_rev numeric;
begin
 actor:=met_authz.current_membership(new.organization_id);
 if actor is null or new.actor_type is distinct from 'membership' or new.actor_membership_id is distinct from actor then
   raise exception 'Audit actor unavailable or mismatched' using errcode='42501';
 end if;
 kind:=met_audit.event_kind(new.action,new.module,new.resource_type);
 if kind is null or new.request_correlation_id is null or new.request_correlation_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    or new.actor_role_snapshot is not null or new.resource_version_id is not null
    or new.redacted_changes is null or jsonb_typeof(new.redacted_changes)<>'object' then
   raise exception 'Unsupported audit event shape' using errcode='23514';
 end if;
 if new.outcome in ('denied','failed') then
   -- Never record target identity or user-submitted input on rejected actions.
   if new.resource_id is not null or new.redacted_changes is distinct from
      jsonb_build_object('reason',case when new.outcome='denied' then 'authorization_denied' else 'operation_failed' end) then
     raise exception 'Unsafe failure event' using errcode='23514'; end if;
 elsif new.outcome='succeeded' then
   if new.resource_id is null then raise exception 'Resource required' using errcode='23514'; end if;
   if kind='status' then
     old_status:=new.redacted_changes->>'status_before'; new_status:=new.redacted_changes->>'status_after';
     if new.redacted_changes is distinct from jsonb_build_object('status_before',old_status,'status_after',new_status)
       or not coalesce(case new.action
       when 'identity.invitation.prepare' then old_status is null and new_status='pending'
       when 'identity.invitation.accept' then old_status='pending' and new_status='accepted'
       when 'identity.invitation.close' then old_status='pending' and new_status in ('expired','revoked')
       when 'identity.membership.status' then
         (old_status='active' and new_status in ('suspended','ended'))
         or (old_status='suspended' and new_status in ('active','ended'))
         or (old_status='invited' and new_status='ended')
       else false end,false) then raise exception 'Invalid audit status transition' using errcode='23514'; end if;
   else
     if jsonb_typeof(new.redacted_changes->'revision_after') is distinct from 'number'
       or coalesce(jsonb_typeof(new.redacted_changes->'revision_before'),'missing') not in ('null','number') then
       raise exception 'Invalid audit revisions' using errcode='23514'; end if;
     before_rev:=(new.redacted_changes->>'revision_before')::numeric;
     after_rev:=(new.redacted_changes->>'revision_after')::numeric;
     if new.redacted_changes is distinct from jsonb_build_object('revision_before',before_rev,'revision_after',after_rev)
       or after_rev<1 or after_rev>9223372036854775807 or trunc(after_rev)<>after_rev
       or (before_rev is null and after_rev<>1)
       or (before_rev is not null and (before_rev<1 or trunc(before_rev)<>before_rev or after_rev<>before_rev+1))
       then raise exception 'Invalid audit revisions' using errcode='23514'; end if;
   end if;
   -- Check the exact target belongs to this org and reflects the logged result.
   -- No dynamic SQL and no unchecked polymorphic resource IDs.
   if not coalesce(case new.resource_type
    when 'invitation' then exists(select 1 from identity.invitations where organization_id=new.organization_id and id=new.resource_id and status=new_status)
    when 'membership' then exists(select 1 from identity.memberships where organization_id=new.organization_id and id=new.resource_id and status=new_status)
    when 'employee' then exists(select 1 from core.employees where organization_id=new.organization_id and id=new.resource_id and row_version=after_rev)
    when 'department' then exists(select 1 from core.departments where organization_id=new.organization_id and id=new.resource_id and row_version=after_rev)
    when 'position' then exists(select 1 from core.positions where organization_id=new.organization_id and id=new.resource_id and row_version=after_rev)
    when 'employee_position' then exists(select 1 from core.employee_positions where organization_id=new.organization_id and id=new.resource_id and row_version=after_rev)
    when 'reporting_line' then exists(select 1 from core.reporting_lines where organization_id=new.organization_id and id=new.resource_id and row_version=after_rev)
    when 'role' then exists(select 1 from identity.roles where organization_id=new.organization_id and id=new.resource_id and row_version=after_rev)
    when 'role_grant' then exists(select 1 from identity.role_grants where organization_id=new.organization_id and id=new.resource_id and row_version=after_rev)
    else false end,false) then raise exception 'Audit target unavailable or mismatched' using errcode='23514'; end if;
 else raise exception 'Unsupported audit outcome' using errcode='23514';
 end if;
 new.id:=gen_random_uuid();
 new.occurred_at:=clock_timestamp();
 return new;
end;
$fn$;
create trigger audit_validate_insert before insert on platform.audit_events for each row execute function met_audit.validate_insert();

create function met_audit.reject_mutation() returns trigger
language plpgsql security invoker set search_path=pg_catalog as $fn$
begin
 raise exception 'Audit events are append-only; approved retention procedure required' using errcode='42501';
end;
$fn$;
create trigger audit_no_change before update or delete or truncate on platform.audit_events
 for each statement execute function met_audit.reject_mutation();

-- Private shared writer. Call only after successful authorized operation
-- inside the SAME transaction. Event validation derives actor from live
-- session/membership, not an arbitrary actor chosen by client.
create function met_audit.record_success(p_org uuid,p_actor uuid,p_action text,p_module text,p_type text,p_id uuid,p_changes jsonb,p_request uuid)
returns uuid language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare event_id uuid;
begin
 insert into platform.audit_events(organization_id,actor_type,actor_membership_id,action,module,resource_type,resource_id,outcome,redacted_changes,request_correlation_id)
 values(p_org,'membership',p_actor,p_action,p_module,p_type,p_id,'succeeded',p_changes,p_request::text)
 returning id into event_id;
 return event_id;
end;
$fn$;

-- Must run in separate committed transaction AFTER failed operation rollback.
-- Never accept arbitrary error messages or target IDs. Caller must verify
-- actual attempted action/outcome; no public endpoint or automatic invocation.
create function met_audit.record_rejection(p_org uuid,p_action text,p_module text,p_type text,p_outcome text,p_request uuid)
returns uuid language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
declare event_id uuid; actor uuid;
begin
 actor:=met_authz.current_membership(p_org);
 if actor is null then raise exception 'No authorized audit scope' using errcode='42501'; end if;
 if p_outcome is null or p_outcome not in ('denied','failed') then raise exception 'Invalid rejection outcome' using errcode='22023'; end if;
 insert into platform.audit_events(organization_id,actor_type,actor_membership_id,action,module,resource_type,outcome,redacted_changes,request_correlation_id)
 values(p_org,'membership',actor,p_action,p_module,p_type,p_outcome,jsonb_build_object('reason',case when p_outcome='denied' then 'authorization_denied' else 'operation_failed' end),p_request::text)
 returning id into event_id;
 return event_id;
end;
$fn$;

-- Preserve original signatures and callers, replace three provisional writers.
create or replace function met_membership.record_transition(p_org uuid,p_actor uuid,p_action text,p_type text,p_id uuid,p_old text,p_new text,p_request uuid)
returns void language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
begin
 perform met_audit.record_success(p_org,p_actor,p_action,'identity',p_type,p_id,jsonb_build_object('status_before',p_old,'status_after',p_new),p_request);
end;
$fn$;
create or replace function met_people.record_change(p_org uuid,p_actor uuid,p_action text,p_type text,p_id uuid,p_before bigint,p_after bigint,p_request uuid)
returns void language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
begin
 perform met_audit.record_success(p_org,p_actor,p_action,'core',p_type,p_id,jsonb_build_object('revision_before',p_before,'revision_after',p_after),p_request);
end;
$fn$;
create or replace function met_roles.record_change(p_org uuid,p_actor uuid,p_action text,p_type text,p_id uuid,p_before bigint,p_after bigint,p_request uuid)
returns void language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
begin
 perform met_audit.record_success(p_org,p_actor,p_action,'identity',p_type,p_id,jsonb_build_object('revision_before',p_before,'revision_after',p_after),p_request);
end;
$fn$;
revoke all on all functions in schema met_audit from public,anon,authenticated,service_role;
revoke all on function met_membership.record_transition(uuid,uuid,text,text,uuid,text,text,uuid),
 met_people.record_change(uuid,uuid,text,text,uuid,bigint,bigint,uuid),
 met_roles.record_change(uuid,uuid,text,text,uuid,bigint,bigint,uuid) from public,anon,authenticated,service_role;

-- Narrow organization-wide auditor projection; no application writer or
-- export endpoint. M08 connects existing Activity Logs UI to this contract.
revoke all on platform.audit_events from public,anon,authenticated,service_role;
grant usage on schema platform to authenticated;
grant select(id,organization_id,actor_membership_id,action,module,resource_type,resource_id,outcome,redacted_changes,request_correlation_id,occurred_at) on platform.audit_events to authenticated;
create policy audit_event_read on platform.audit_events for select to authenticated
 using (met_authz.has_permission(organization_id,'audit.read',null));
create view met_api.audit_directory with (security_invoker=true,security_barrier=true) as
 select id,organization_id,actor_membership_id,action,module,resource_type,resource_id,outcome,redacted_changes,request_correlation_id,occurred_at
 from platform.audit_events;
revoke all on met_api.audit_directory from public,anon,authenticated,service_role;
grant select on met_api.audit_directory to authenticated;
-- Owner/superuser may bypass triggers or DDL. Not tamper-proof external storage.
-- Retention, full denial capture, operator events and idempotency remain gates.
commit;
