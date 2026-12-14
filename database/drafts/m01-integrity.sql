-- M01.2 review candidate. Apply AFTER m01-foundation.sql in isolated local DB only.
-- All canonical tables remain default-deny; no API, grants or production migration.
begin;
do $pre$
declare t record; n bigint;
begin
 if pg_catalog.to_regclass('identity.role_grants') is null or pg_catalog.to_regclass('core.reporting_lines') is null then
   raise exception 'M01.1 must be installed first';
 end if;
 for t in select schemaname,tablename from pg_catalog.pg_tables where schemaname in ('core','identity','platform') loop
   execute pg_catalog.format('select count(*) from %I.%I',t.schemaname,t.tablename) into n;
   if n <> 0 then raise exception 'Nonempty canonical table %.%; review existing data before hardening',t.schemaname,t.tablename; end if;
 end loop;
end;
$pre$;

create schema met_integrity;
revoke all on schema met_integrity from public,anon,authenticated,service_role;
-- One private technical row, not a business master. A write (not only an advisory lock)
-- serializes validation and creates a write conflict under repeatable-read/serializable.
create table met_integrity.relationship_guard (
 singleton boolean primary key default true check (singleton),
 revision bigint not null default 1 check (revision >= 1)
);
insert into met_integrity.relationship_guard(singleton) values(true);
alter table met_integrity.relationship_guard enable row level security;
revoke all on table met_integrity.relationship_guard from public,anon,authenticated,service_role;

-- Dates represent inclusive business dates. Null upper bound = open-ended.
alter table core.employees add constraint employees_finite_dates
 check ((hired_on is null or isfinite(hired_on)) and (ended_on is null or isfinite(ended_on)));
alter table core.employee_positions add constraint employee_positions_finite_dates
 check (isfinite(starts_on) and (ends_on is null or isfinite(ends_on)));
alter table core.reporting_lines add constraint reporting_lines_finite_dates
 check (isfinite(starts_on) and (ends_on is null or isfinite(ends_on)));
alter table identity.memberships add constraint memberships_finite_dates
 check ((joined_at is null or isfinite(joined_at)) and (ended_at is null or isfinite(ended_at)));
alter table identity.role_grants add constraint role_grants_finite_dates
 check (isfinite(starts_at) and (ends_at is null or isfinite(ends_at)) and (revoked_at is null or isfinite(revoked_at)));
alter table identity.invitations add constraint invitations_finite_dates
 check (isfinite(expires_at) and (accepted_at is null or isfinite(accepted_at)));

-- Server-maintained metadata and immutable primary/organization keys.
-- Version increments once per UPDATE (including no-op updates). Future write API must
-- compare expected row_version in the UPDATE predicate, not just read it beforehand.
create function met_integrity.stamp_row() returns trigger
language plpgsql volatile security invoker set search_path=pg_catalog as $fn$
begin
 if tg_op = 'INSERT' then
   new.created_at := clock_timestamp();
   new.updated_at := new.created_at;
   new.row_version := 1;
 else
   if (to_jsonb(new)->'id') is distinct from (to_jsonb(old)->'id')
      or (to_jsonb(new)->'organization_id') is distinct from (to_jsonb(old)->'organization_id')
      or (tg_table_name = 'user_preferences' and (to_jsonb(new)->'membership_id') is distinct from (to_jsonb(old)->'membership_id')) then
     raise exception 'Primary identity and organization cannot be changed' using errcode='23514';
   end if;
   if tg_table_name = 'employee_positions' and
      ((to_jsonb(new)->'employee_id') is distinct from (to_jsonb(old)->'employee_id') or
       (to_jsonb(new)->'position_id') is distinct from (to_jsonb(old)->'position_id')) then
     raise exception 'Assignment employee and position cannot be reassigned' using errcode='23514';
   end if;
   if tg_table_name = 'reporting_lines' and
      ((to_jsonb(new)->'subordinate_assignment_id') is distinct from (to_jsonb(old)->'subordinate_assignment_id') or
       (to_jsonb(new)->'supervisor_assignment_id') is distinct from (to_jsonb(old)->'supervisor_assignment_id')) then
     raise exception 'Reporting line endpoints cannot be reassigned' using errcode='23514';
   end if;
   new.created_at := old.created_at;
   new.updated_at := greatest(clock_timestamp(),old.updated_at);
   new.row_version := old.row_version + 1;
 end if;
 return new;
end;
$fn$;
do $triggers$
declare t record;
begin
 for t in select table_schema,table_name from information_schema.columns
   where table_schema in ('core','identity') and column_name='row_version' loop
   execute format('create trigger a00_stamp_row before insert or update on %I.%I for each row execute function met_integrity.stamp_row()',t.table_schema,t.table_name);
 end loop;
end;
$triggers$;

-- Date-range and graph validation. All related writes take the same transaction-held
-- guard before modifying rows. AFTER STATEMENT sees the final state of a multi-row edit.
-- row_security=off means error rather than silently validating a filtered graph.
-- No security-definer function; future write service must be trusted and reviewed.
create function met_integrity.lock_relationships() returns trigger
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
begin
 update met_integrity.relationship_guard set revision=revision+1 where singleton;
 if not found then raise exception 'Relationship guard unavailable'; end if;
 return null;
end;
$fn$;

create function met_integrity.validate_relationships() returns trigger
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
begin
 -- Detect any cycle, including a multi-row edit. Walk by organization.
 if exists (
   with recursive walk(org,node,path,cycle) as (
     select organization_id,id,array[id],false from core.departments
     union all
     select w.org,d.parent_id,w.path||d.parent_id,d.parent_id=any(w.path)
     from walk w join core.departments d on d.organization_id=w.org and d.id=w.node
     where d.parent_id is not null and not w.cycle
   ) select 1 from walk where cycle
 ) then raise exception 'Circular department hierarchy' using errcode='23514'; end if;

 -- An employee may hold different positions simultaneously, but not the same
 -- position twice in overlapping periods. Primary-position exclusivity is deferred.
 if exists (
   select 1 from core.employee_positions a join core.employee_positions b
     on a.organization_id=b.organization_id and a.employee_id=b.employee_id and a.position_id=b.position_id and a.id<b.id
   where daterange(a.starts_on,a.ends_on,'[]') && daterange(b.starts_on,b.ends_on,'[]')
 ) then raise exception 'Overlapping assignments for the same employee and position' using errcode='23514'; end if;

 -- An assignment must not extend outside known employment dates.
 if exists (
   select 1 from core.employee_positions a join core.employees e
     on e.organization_id=a.organization_id and e.id=a.employee_id
   where not (daterange(a.starts_on,a.ends_on,'[]') <@ daterange(e.hired_on,e.ended_on,'[]'))
 ) then raise exception 'Position assignment outside known employment interval' using errcode='23514'; end if;

 -- Reporting line validity requires both assignments to cover the entire interval.
 -- Different assignments for the same employee cannot form self-reporting edges.
 if exists (
   select 1 from core.reporting_lines l
   join core.employee_positions a on a.organization_id=l.organization_id and a.id=l.subordinate_assignment_id
   join core.employee_positions b on b.organization_id=l.organization_id and b.id=l.supervisor_assignment_id
   where a.employee_id=b.employee_id
     or not (daterange(l.starts_on,l.ends_on,'[]') <@ daterange(a.starts_on,a.ends_on,'[]'))
     or not (daterange(l.starts_on,l.ends_on,'[]') <@ daterange(b.starts_on,b.ends_on,'[]'))
 ) then raise exception 'Self-reporting or reporting interval outside assignment' using errcode='23514'; end if;
 if exists (
   select 1 from core.reporting_lines a join core.reporting_lines b
     on a.organization_id=b.organization_id and a.subordinate_assignment_id=b.subordinate_assignment_id
     and a.supervisor_assignment_id=b.supervisor_assignment_id and a.id<b.id
   where daterange(a.starts_on,a.ends_on,'[]') && daterange(b.starts_on,b.ends_on,'[]')
 ) then raise exception 'Overlapping duplicate reporting line' using errcode='23514'; end if;

 -- Reporting cycles are employee-level, not only assignment-level. Intersect
 -- validity periods along the entire path; historical nonconcurrent reverse
 -- reporting relationships remain possible.
 if exists (
   with recursive edges(org,src,dst,period) as (
     select l.organization_id,a.employee_id,b.employee_id,daterange(l.starts_on,l.ends_on,'[]')
     from core.reporting_lines l
     join core.employee_positions a on a.organization_id=l.organization_id and a.id=l.subordinate_assignment_id
     join core.employee_positions b on b.organization_id=l.organization_id and b.id=l.supervisor_assignment_id
   ), walk(org,node,period,path,cycle) as (
     select org,dst,period,array[src,dst],src=dst from edges
     union all
     select w.org,e.dst,w.period*e.period,w.path||e.dst,e.dst=any(w.path)
     from walk w join edges e on e.org=w.org and e.src=w.node
     where not w.cycle and w.period && e.period
   ) select 1 from walk where cycle
 ) then raise exception 'Circular employee reporting relationship in an overlapping period' using errcode='23514'; end if;
 return null;
end;
$fn$;

do $graph$
declare t text;
begin
 foreach t in array array['departments','employees','employee_positions','reporting_lines'] loop
   execute format('create trigger a00_relationship_lock before insert or update or delete on core.%I for each statement execute function met_integrity.lock_relationships()',t);
   execute format('create trigger z99_relationship_check after insert or update or delete on core.%I for each statement execute function met_integrity.validate_relationships()',t);
 end loop;
end;
$graph$;

-- Organization configuration: actual named timezone, syntactic currency code only.
-- Approved ISO currency catalog/rounding are deferred to Finance; no invented list.
create function met_integrity.validate_organization() returns trigger
language plpgsql volatile security invoker set search_path=pg_catalog as $fn$
begin
 if not exists(select 1 from pg_timezone_names where name=new.timezone) then
   raise exception 'Unknown timezone name' using errcode='23514';
 end if;
 return new;
end;
$fn$;
create trigger b10_organization_check before insert or update on core.organizations
for each row execute function met_integrity.validate_organization();

-- Validate provider binding when a profile is activated or its provider/email changes.
-- Provider can later revoke/change email independently; M01.3 must recheck live
-- authorization and M01.4 owns session verification and synchronization.
create function met_integrity.validate_profile() returns trigger
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
begin
 if tg_op='UPDATE' then
   if old.status='ended' and (new.status<>'ended' or (new.auth_user_id is distinct from old.auth_user_id and new.auth_user_id is not null)) then
     raise exception 'Ended profile cannot be reactivated' using errcode='23514';
   end if;
   if old.auth_user_id is not null and new.auth_user_id is distinct from old.auth_user_id
      and not (new.auth_user_id is null and new.status='ended') then
     raise exception 'Provider identity cannot be reassigned' using errcode='23514';
   end if;
 end if;
 if new.status='active' then
   if not exists (
     select 1 from auth.users u where u.id=new.auth_user_id
       and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)
       and lower(btrim(u.email))=lower(btrim(new.verified_email))
   ) then raise exception 'Active profile requires matching confirmed provider email' using errcode='23514'; end if;
 end if;
 return new;
end;
$fn$;
create trigger b10_profile_check before insert or update on identity.user_profiles
for each row execute function met_integrity.validate_profile();

create function met_integrity.validate_membership() returns trigger
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
begin
 if tg_op='UPDATE' then
   if new.user_profile_id<>old.user_profile_id or
      (old.employee_id is not null and new.employee_id is distinct from old.employee_id) then
     raise exception 'Existing membership identity cannot be reassigned' using errcode='23514';
   end if;
   if old.status<>new.status and not (
      (old.status='invited' and new.status in ('active','ended'))
      or (old.status='active' and new.status in ('suspended','ended'))
      or (old.status='suspended' and new.status in ('active','ended'))
   ) then raise exception 'Invalid membership status transition' using errcode='23514'; end if;
   if old.joined_at is not null and new.joined_at is distinct from old.joined_at then
     raise exception 'Join timestamp cannot be rewritten' using errcode='23514';
   end if;
   if old.ended_at is not null and new.ended_at is distinct from old.ended_at then
     raise exception 'End timestamp cannot be rewritten' using errcode='23514';
   end if;
 end if;
 if new.status='active' and not exists (
   select 1 from identity.user_profiles p join auth.users u on u.id=p.auth_user_id
   join core.organizations o on o.id=new.organization_id
   where p.id=new.user_profile_id and p.status='active' and o.status='active'
     and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)
     and lower(btrim(u.email))=lower(btrim(p.verified_email))
 ) then raise exception 'Activation requires active organization and confirmed active profile' using errcode='23514'; end if;
 return new;
end;
$fn$;
create trigger b10_membership_check before insert or update on identity.memberships
for each row execute function met_integrity.validate_membership();

-- A grant is immutable apart from one revocation. A scheduled grant may be
-- revoked before starts_at. New grant requires a new row. Actor authorization,
-- grant delegation and last-admin protection belong to reviewed write APIs.
create function met_integrity.validate_grant() returns trigger
language plpgsql volatile security invoker set search_path=pg_catalog as $fn$
begin
 if tg_op='INSERT' then
   if new.revoked_at is not null then
     raise exception 'New grant cannot be pre-revoked' using errcode='23514';
   end if;
 else
   if (new.membership_id,new.role_id,new.scope_type,new.department_id,new.starts_at,new.ends_at,new.granted_by_membership_id)
      is distinct from (old.membership_id,old.role_id,old.scope_type,old.department_id,old.starts_at,old.ends_at,old.granted_by_membership_id)
      or (old.revoked_at is not null and new.revoked_at is distinct from old.revoked_at) then
     raise exception 'Grant terms and prior revocation are immutable' using errcode='23514';
   end if;
   if old.revoked_at is null and new.revoked_at is not null then new.revoked_at:=clock_timestamp(); end if;
 end if;
 return new;
end;
$fn$;
create trigger b10_grant_check before insert or update on identity.role_grants
for each row execute function met_integrity.validate_grant();

-- Invitation immutable recipient and sender, one terminal transition.
-- Acceptance must refer to same org, active membership, matching confirmed
-- email and (if specified) the intended employee. No actual invite is sent here.
create function met_integrity.validate_invitation() returns trigger
language plpgsql volatile security invoker set search_path=pg_catalog set row_security=off as $fn$
begin
 if tg_op='INSERT' then
   if new.status<>'pending' then raise exception 'New invitation must be pending' using errcode='23514'; end if;
 else
   if (new.email,new.employee_id,new.invited_by_membership_id,new.expires_at)
      is distinct from (old.email,old.employee_id,old.invited_by_membership_id,old.expires_at)
      or (old.status<>'pending' and (new.status,new.accepted_membership_id,new.accepted_at)
        is distinct from (old.status,old.accepted_membership_id,old.accepted_at)) then
     raise exception 'Invitation terms and terminal state are immutable' using errcode='23514';
   end if;
   if old.status='pending' and new.status='expired' and clock_timestamp()<new.expires_at then
     raise exception 'Invitation has not expired' using errcode='23514';
   end if;
   if old.status='pending' and new.status='accepted' then
     new.accepted_at:=clock_timestamp();
     if new.accepted_at>=new.expires_at or not exists (
       select 1 from identity.memberships m
       join identity.user_profiles p on p.id=m.user_profile_id
       join auth.users u on u.id=p.auth_user_id
       join core.organizations o on o.id=m.organization_id
       where m.organization_id=new.organization_id and m.id=new.accepted_membership_id
         and m.status='active' and p.status='active' and o.status='active'
         and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)
         and lower(btrim(u.email))=lower(btrim(new.email))
         and lower(btrim(u.email))=lower(btrim(p.verified_email))
         and (new.employee_id is null or m.employee_id=new.employee_id)
     ) then raise exception 'Invitation acceptance requires valid matching active identity' using errcode='23514'; end if;
   end if;
 end if;
 return new;
end;
$fn$;
create trigger b10_invitation_check before insert or update on identity.invitations
for each row execute function met_integrity.validate_invitation();

-- No publicly callable helper. Trigger functions execute as the invoker;
-- row_security=off makes partial graph/auth visibility fail instead of silently pass.
revoke all on all functions in schema met_integrity from public,anon,authenticated,service_role;
alter default privileges in schema met_integrity revoke all on tables from public,anon,authenticated,service_role;
-- Global default EXECUTE cannot be revoked schema-locally; explicit revocation above.
commit;
