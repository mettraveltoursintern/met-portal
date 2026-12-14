-- M01.1 physical schema candidate. REVIEW ONLY; not in automatic migration directory.
-- Run only in an isolated disposable PostgreSQL 17 / Supabase environment.
-- No legacy data, credentials, users, grants or provider settings are migrated.
-- F09 authorization and F10 legacy cutover are NOT included. All new application roles denied.
begin;

-- Fail closed on unexpected prior state. Fresh installation or empty legacy auth is supported.
do $guard$
declare
  relation_name text;
  row_count bigint;
  legacy_count integer := 0;
begin
  if exists (select 1 from pg_catalog.pg_namespace where nspname in ('core','identity','platform')) then
    raise exception 'Canonical schema already exists; review state, do not replay M01.1';
  end if;
  if pg_catalog.to_regclass('auth.users') is null then
    raise exception 'Supabase auth.users is required';
  end if;
  foreach relation_name in array array['organizations','positions','memberships','membership_positions','account_directory'] loop
    if pg_catalog.to_regclass('public.' || relation_name) is not null then
      legacy_count := legacy_count + 1;
      execute pg_catalog.format('select count(*) from public.%I',relation_name) into row_count;
      if row_count <> 0 then
        raise exception 'Legacy public.% contains records; stop for approved reconciliation', relation_name;
      end if;
    end if;
  end loop;
  if legacy_count not in (0,5) then
    raise exception 'Partial legacy schema detected; review before proceeding';
  end if;
  if exists (select 1 from auth.users) then
    raise exception 'Auth users exist; stop for approved identity reconciliation';
  end if;
end;
$guard$;

create schema core;
create schema identity;
create schema platform;
revoke all on schema core,identity,platform from public,anon,authenticated,service_role;

-- F01. Root organization. No invented organization or default role seeded.
create table core.organizations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9][A-Z0-9_-]{0,39}$'),
  legal_name text not null check (char_length(btrim(legal_name)) between 1 and 200),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 150),
  timezone text not null default 'Asia/Manila' check (char_length(btrim(timezone)) between 1 and 100),
  default_currency text not null default 'PHP' check (default_currency ~ '^[A-Z]{3}$'),
  status text not null default 'inactive' check (status in ('active','inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1 check (row_version >= 1)
);

-- F02. Global identity, distinct from employee and organization membership.
-- Detach only through a future audited offboarding procedure, then allow provider deletion.
create table identity.user_profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete restrict,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 150),
  verified_email text check (char_length(btrim(verified_email)) between 3 and 254),
  status text not null default 'inactive' check (status in ('active','inactive','ended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1 check (row_version >= 1),
  check (status <> 'active' or (auth_user_id is not null and verified_email is not null))
);

-- F03. Canonical organizational masters.
create table core.departments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references core.organizations(id) on delete restrict,
  code text not null check (code ~ '^[A-Z0-9][A-Z0-9_-]{0,39}$'),
  name text not null check (char_length(btrim(name)) between 1 and 150),
  description text check (char_length(description) <= 4000),
  parent_id uuid,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1 check (row_version >= 1),
  unique (organization_id,id),
  unique (organization_id,code),
  foreign key (organization_id,parent_id) references core.departments(organization_id,id) on delete restrict,
  check (parent_id is null or parent_id <> id)
);
create index departments_parent_idx on core.departments(organization_id,parent_id);

create table core.positions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references core.organizations(id) on delete restrict,
  department_id uuid not null,
  code text not null check (code ~ '^[A-Z0-9][A-Z0-9_-]{0,39}$'),
  title text not null check (char_length(btrim(title)) between 1 and 150),
  employment_type text check (char_length(btrim(employment_type)) between 1 and 80),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1 check (row_version >= 1),
  unique (organization_id,id),
  unique (organization_id,code),
  foreign key (organization_id,department_id) references core.departments(organization_id,id) on delete restrict
);
create index positions_department_idx on core.positions(organization_id,department_id);

create table core.employees (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references core.organizations(id) on delete restrict,
  employee_code text not null check (char_length(btrim(employee_code)) between 1 and 60),
  full_name text not null check (char_length(btrim(full_name)) between 1 and 200),
  primary_department_id uuid,
  work_email text check (char_length(btrim(work_email)) between 3 and 254),
  work_phone text check (char_length(btrim(work_phone)) between 1 and 40),
  employment_type text not null check (char_length(btrim(employment_type)) between 1 and 80),
  hired_on date,
  ended_on date,
  status text not null default 'inactive' check (status in ('active','inactive','on_leave','ended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1 check (row_version >= 1),
  unique (organization_id,id),
  unique (organization_id,employee_code),
  foreign key (organization_id,primary_department_id) references core.departments(organization_id,id) on delete restrict,
  check (hired_on is null or ended_on is null or ended_on >= hired_on)
);
create index employees_department_idx on core.employees(organization_id,primary_department_id);

-- F04. One membership per global profile per organization; employee link optional.
create table identity.memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references core.organizations(id) on delete restrict,
  user_profile_id uuid not null references identity.user_profiles(id) on delete restrict,
  employee_id uuid,
  status text not null default 'invited' check (status in ('invited','active','suspended','ended')),
  joined_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1 check (row_version >= 1),
  unique (organization_id,id),
  unique (organization_id,user_profile_id),
  foreign key (organization_id,employee_id) references core.employees(organization_id,id) on delete restrict,
  check (status not in ('active','suspended') or joined_at is not null),
  check ((status = 'ended') = (ended_at is not null)),
  check (joined_at is null or ended_at is null or ended_at >= joined_at)
);
create unique index memberships_employee_uq on identity.memberships(organization_id,employee_id) where employee_id is not null;
create index memberships_profile_status_idx on identity.memberships(user_profile_id,status);

-- F05. Multiple simultaneous positions, independent of system roles.
create table core.employee_positions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references core.organizations(id) on delete restrict,
  employee_id uuid not null,
  position_id uuid not null,
  starts_on date not null,
  ends_on date,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1 check (row_version >= 1),
  unique (organization_id,id),
  unique (organization_id,employee_id,position_id,starts_on),
  foreign key (organization_id,employee_id) references core.employees(organization_id,id) on delete restrict,
  foreign key (organization_id,position_id) references core.positions(organization_id,id) on delete restrict,
  check (ends_on is null or ends_on >= starts_on)
);
create index employee_positions_position_idx on core.employee_positions(organization_id,position_id);

create table core.reporting_lines (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references core.organizations(id) on delete restrict,
  subordinate_assignment_id uuid not null,
  supervisor_assignment_id uuid not null,
  starts_on date not null,
  ends_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1 check (row_version >= 1),
  unique (organization_id,id),
  unique (organization_id,subordinate_assignment_id,supervisor_assignment_id,starts_on),
  foreign key (organization_id,subordinate_assignment_id) references core.employee_positions(organization_id,id) on delete restrict,
  foreign key (organization_id,supervisor_assignment_id) references core.employee_positions(organization_id,id) on delete restrict,
  check (subordinate_assignment_id <> supervisor_assignment_id),
  check (ends_on is null or ends_on >= starts_on)
);
create index reporting_lines_supervisor_idx on core.reporting_lines(organization_id,supervisor_assignment_id);

-- F06. Role permission bundles and explicit grants. Project scope introduced in M03.
create table identity.roles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references core.organizations(id) on delete restrict,
  code text not null check (code ~ '^[a-z][a-z0-9_.-]{0,79}$'),
  name text not null check (char_length(btrim(name)) between 1 and 150),
  description text check (char_length(description) <= 4000),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1 check (row_version >= 1),
  unique (organization_id,id),
  unique (organization_id,code)
);
create table identity.permissions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references core.organizations(id) on delete restrict,
  code text not null check (code ~ '^[a-z][a-z0-9_.-]{0,119}$'),
  description text check (char_length(description) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1 check (row_version >= 1),
  unique (organization_id,id),
  unique (organization_id,code)
);
create table identity.role_permissions (
  organization_id uuid not null references core.organizations(id) on delete restrict,
  role_id uuid not null,
  permission_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (organization_id,role_id,permission_id),
  foreign key (organization_id,role_id) references identity.roles(organization_id,id) on delete restrict,
  foreign key (organization_id,permission_id) references identity.permissions(organization_id,id) on delete restrict
);
create index role_permissions_permission_idx on identity.role_permissions(organization_id,permission_id);

create table identity.role_grants (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references core.organizations(id) on delete restrict,
  membership_id uuid not null,
  role_id uuid not null,
  scope_type text not null check (scope_type in ('organization','department')),
  department_id uuid,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  revoked_at timestamptz,
  granted_by_membership_id uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1 check (row_version >= 1),
  unique (organization_id,id),
  foreign key (organization_id,membership_id) references identity.memberships(organization_id,id) on delete restrict,
  foreign key (organization_id,role_id) references identity.roles(organization_id,id) on delete restrict,
  foreign key (organization_id,department_id) references core.departments(organization_id,id) on delete restrict,
  foreign key (organization_id,granted_by_membership_id) references identity.memberships(organization_id,id) on delete restrict,
  check ((scope_type = 'organization' and department_id is null) or (scope_type = 'department' and department_id is not null)),
  check (ends_at is null or ends_at > starts_at)
);
-- An expired unrevoked grant must be explicitly retired before replacement; no overlapping unrevoked grants.
create unique index role_grants_org_open_uq on identity.role_grants(organization_id,membership_id,role_id)
  where scope_type = 'organization' and revoked_at is null;
create unique index role_grants_dept_open_uq on identity.role_grants(organization_id,membership_id,role_id,department_id)
  where scope_type = 'department' and revoked_at is null;
create index role_grants_membership_idx on identity.role_grants(organization_id,membership_id,revoked_at);
create index role_grants_role_idx on identity.role_grants(organization_id,role_id);
create index role_grants_grantor_idx on identity.role_grants(organization_id,granted_by_membership_id);

-- F07. Provider owns token generation; never store raw invitation secrets.
create table identity.invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references core.organizations(id) on delete restrict,
  email text not null check (char_length(btrim(email)) between 3 and 254),
  employee_id uuid,
  expires_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','accepted','revoked','expired')),
  invited_by_membership_id uuid not null,
  accepted_membership_id uuid,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1 check (row_version >= 1),
  unique (organization_id,id),
  foreign key (organization_id,employee_id) references core.employees(organization_id,id) on delete restrict,
  foreign key (organization_id,invited_by_membership_id) references identity.memberships(organization_id,id) on delete restrict,
  foreign key (organization_id,accepted_membership_id) references identity.memberships(organization_id,id) on delete restrict,
  check (expires_at > created_at),
  check ((status = 'accepted' and accepted_membership_id is not null and accepted_at is not null and accepted_at >= created_at and accepted_at <= expires_at)
    or (status <> 'accepted' and accepted_membership_id is null and accepted_at is null))
);
create unique index invitations_pending_email_uq on identity.invitations(organization_id,lower(btrim(email))) where status = 'pending';
create index invitations_expiry_idx on identity.invitations(organization_id,status,expires_at);

create table identity.user_preferences (
  membership_id uuid primary key,
  organization_id uuid not null references core.organizations(id) on delete restrict,
  preferences jsonb not null default '{}'::jsonb check (jsonb_typeof(preferences) = 'object' and octet_length(preferences::text) <= 8192),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  row_version bigint not null default 1 check (row_version >= 1),
  unique (organization_id,membership_id),
  foreign key (organization_id,membership_id) references identity.memberships(organization_id,id) on delete restrict
);

-- F08. Audit storage only; writer, immutable-event enforcement and retention follow M01.8.
create table platform.audit_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references core.organizations(id) on delete restrict,
  actor_type text not null check (actor_type in ('membership','system','operator')),
  actor_membership_id uuid,
  actor_role_snapshot jsonb check (jsonb_typeof(actor_role_snapshot) = 'object' and octet_length(actor_role_snapshot::text) <= 8192),
  action text not null check (char_length(btrim(action)) between 1 and 120),
  module text not null check (char_length(btrim(module)) between 1 and 80),
  resource_type text not null check (char_length(btrim(resource_type)) between 1 and 100),
  resource_id uuid,
  resource_version_id uuid,
  outcome text not null check (outcome in ('succeeded','denied','failed')),
  redacted_changes jsonb check (jsonb_typeof(redacted_changes) = 'object' and octet_length(redacted_changes::text) <= 16384),
  request_correlation_id text not null check (char_length(btrim(request_correlation_id)) between 1 and 128),
  occurred_at timestamptz not null default now(),
  unique (organization_id,id),
  foreign key (organization_id,actor_membership_id) references identity.memberships(organization_id,id) on delete restrict,
  check ((actor_type = 'membership') = (actor_membership_id is not null))
);
create index audit_events_time_idx on platform.audit_events(organization_id,occurred_at desc,id);
create index audit_events_actor_idx on platform.audit_events(organization_id,actor_membership_id,occurred_at desc);
create index audit_events_resource_idx on platform.audit_events(organization_id,resource_type,resource_id,occurred_at desc);
create index audit_events_correlation_idx on platform.audit_events(organization_id,request_correlation_id);

-- Explicit default-deny. No policies, functions or user-facing grants yet.
-- New objects are in private schemas; exposure settings are verified separately.
do $rls$
declare t record;
begin
  for t in select schemaname,tablename from pg_catalog.pg_tables where schemaname in ('core','identity','platform') loop
    execute pg_catalog.format('alter table %I.%I enable row level security',t.schemaname,t.tablename);
    execute pg_catalog.format('revoke all on table %I.%I from public,anon,authenticated,service_role',t.schemaname,t.tablename);
  end loop;
end;
$rls$;
alter default privileges in schema core,identity,platform revoke all on tables from public,anon,authenticated,service_role;
-- Global default function EXECUTE privileges are addressed with per-function revocation when functions are created.
commit;
