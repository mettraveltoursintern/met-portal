-- Review in a NEW, MET-owned Supabase project before running. Not applied yet.
begin;
create schema if not exists met_private;
revoke all on schema met_private from public;
grant usage on schema met_private to authenticated;

create table public.organizations (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(trim(name)) between 1 and 150),
 created_at timestamptz not null default now()
);
create table public.positions (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 title text not null check (char_length(trim(title)) between 1 and 120),
 department text not null default '' check (char_length(department)<=120),
 unique(organization_id,id)
);
create unique index positions_unique_title on public.positions (organization_id,lower(trim(title)),lower(trim(department)));
create table public.memberships (
 organization_id uuid not null references public.organizations(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 display_name text not null check (char_length(trim(display_name)) between 1 and 150),
 email text not null,
 access_level text not null default 'member' check(access_level in ('owner','member')),
 active boolean not null default true,
 created_at timestamptz not null default now(),
 primary key(organization_id,user_id)
);
-- Many-to-many assignments are scoped to a single organization by both foreign keys.
create table public.membership_positions (
 organization_id uuid not null,
 user_id uuid not null,
 position_id uuid not null,
 assigned_at timestamptz not null default now(),
 primary key(organization_id,user_id,position_id),
 foreign key(organization_id,user_id) references public.memberships(organization_id,user_id) on delete cascade,
 foreign key(organization_id,position_id) references public.positions(organization_id,id) on delete cascade
);
create index membership_positions_by_position on public.membership_positions(organization_id,position_id);
create unique index one_owner_per_org on public.memberships(organization_id) where access_level='owner';
create index membership_user on public.memberships(user_id,active);
-- Server-only directory used to attach an existing authenticated account without sending another invitation.
create table public.account_directory (
 user_id uuid primary key references auth.users(id) on delete cascade,
 email text not null
);
create unique index account_directory_email on public.account_directory(lower(email));
create function met_private.sync_account() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.email is not null then
  insert into public.account_directory(user_id,email) values(new.id,lower(new.email))
  on conflict(user_id) do update set email=excluded.email;
  update public.memberships set email=new.email where user_id=new.id;
 else
  delete from public.account_directory where user_id=new.id;
 end if;
 return new;
end; $$;
revoke all on function met_private.sync_account() from public,anon,authenticated;
create trigger met_sync_account after insert or update of email on auth.users for each row execute function met_private.sync_account();
insert into public.account_directory(user_id,email) select id,lower(email) from auth.users where email is not null;

-- Private security-definer lookups prevent recursive membership RLS. Each uses caller identity.
create function met_private.is_member(org uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.memberships m where m.organization_id=org and m.user_id=(select auth.uid()) and m.active);
$$;
create function met_private.is_owner(org uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.memberships m where m.organization_id=org and m.user_id=(select auth.uid()) and m.active and m.access_level='owner');
$$;
revoke all on function met_private.is_member(uuid),met_private.is_owner(uuid) from public,anon,authenticated;
grant execute on function met_private.is_member(uuid),met_private.is_owner(uuid) to authenticated;

alter table public.organizations enable row level security;
alter table public.positions enable row level security;
alter table public.memberships enable row level security;
alter table public.account_directory enable row level security;
alter table public.membership_positions enable row level security;
revoke all on public.organizations,public.positions,public.memberships,public.account_directory,public.membership_positions from anon,authenticated;
grant select on public.organizations,public.positions,public.memberships,public.membership_positions to authenticated;
grant insert (organization_id,title,department),update(title,department) on public.positions to authenticated;
grant insert(organization_id,user_id,display_name,email),update(display_name,active) on public.memberships to authenticated;
grant insert(organization_id,user_id,position_id),delete on public.membership_positions to authenticated;
grant select on public.account_directory to service_role;
create policy organization_read on public.organizations for select to authenticated using (met_private.is_member(id));
create policy position_read on public.positions for select to authenticated using (met_private.is_member(organization_id));
create policy position_create on public.positions for insert to authenticated with check (met_private.is_owner(organization_id));
create policy position_edit on public.positions for update to authenticated using (met_private.is_owner(organization_id)) with check (met_private.is_owner(organization_id));
create policy membership_read on public.memberships for select to authenticated using ((user_id=(select auth.uid()) and active) or met_private.is_owner(organization_id));
create policy membership_create on public.memberships for insert to authenticated with check (met_private.is_owner(organization_id) and access_level='member' and active);
create policy membership_edit on public.memberships for update to authenticated using (met_private.is_owner(organization_id)) with check (met_private.is_owner(organization_id) and (access_level='member' or active));
create policy assignment_read on public.membership_positions for select to authenticated using (met_private.is_owner(organization_id) or (user_id=(select auth.uid()) and met_private.is_member(organization_id)));
create policy assignment_create on public.membership_positions for insert to authenticated with check (met_private.is_owner(organization_id));
create policy assignment_delete on public.membership_positions for delete to authenticated using (met_private.is_owner(organization_id));

-- Invoker RPCs keep membership and position changes atomic and subject to RLS.
create function public.add_workspace_member(p_org uuid,p_user uuid,p_name text,p_email text,p_positions uuid[])
returns void language plpgsql security invoker set search_path='' as $$
begin
 if not met_private.is_owner(p_org) then raise exception 'Not authorized' using errcode='42501'; end if;
 insert into public.memberships(organization_id,user_id,display_name,email) values(p_org,p_user,p_name,p_email);
 insert into public.membership_positions(organization_id,user_id,position_id)
 select distinct p_org,p_user,x from unnest(coalesce(p_positions,array[]::uuid[])) as t(x);
end; $$;
create function public.edit_workspace_member(p_org uuid,p_user uuid,p_name text,p_active boolean,p_positions uuid[])
returns void language plpgsql security invoker set search_path='' as $$
begin
 if not met_private.is_owner(p_org) then raise exception 'Not authorized' using errcode='42501'; end if;
 update public.memberships set display_name=p_name,active=p_active where organization_id=p_org and user_id=p_user;
 if not found then raise exception 'Membership not found'; end if;
 delete from public.membership_positions where organization_id=p_org and user_id=p_user;
 insert into public.membership_positions(organization_id,user_id,position_id)
 select distinct p_org,p_user,x from unnest(coalesce(p_positions,array[]::uuid[])) as t(x);
end; $$;
revoke all on function public.add_workspace_member(uuid,uuid,text,text,uuid[]),public.edit_workspace_member(uuid,uuid,text,boolean,uuid[]) from public,anon,authenticated;
grant execute on function public.add_workspace_member(uuid,uuid,text,text,uuid[]),public.edit_workspace_member(uuid,uuid,text,boolean,uuid[]) to authenticated;
commit;

-- Bootstrap separately in SQL editor AFTER creating the initial owner in Auth > Users.
-- Replace values with MET-approved name and actual Auth user UUID; execute once.
-- with new_org as (insert into public.organizations(name) select 'MET Travel & Tours' from auth.users where id='REPLACE-WITH-AUTH-USER-UUID'::uuid and email is not null returning id)
-- insert into public.memberships(organization_id,user_id,display_name,email,access_level)
-- select new_org.id,u.id,'Owner display name',u.email,'owner' from new_org cross join auth.users u
-- where u.id='REPLACE-WITH-AUTH-USER-UUID'::uuid and u.email is not null;
