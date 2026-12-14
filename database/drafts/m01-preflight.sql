-- Read-only inspection for M01.1. Does not authorize DDL.
select current_database() as database_name, current_setting('server_version') as postgres_version;
select nspname as existing_canonical_schema from pg_catalog.pg_namespace
where nspname in ('core','identity','platform') order by nspname;
select n.nspname as schema_name,c.relname as table_name,c.relrowsecurity as rls_enabled
from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
where c.relkind in ('r','p') and
 ((n.nspname='public' and c.relname in ('organizations','positions','memberships','membership_positions','account_directory'))
 or n.nspname in ('core','identity','platform')) order by 1,2;
-- Count only; never select employee or Auth user contents.
do $counts$
declare t text; n bigint;
begin
  foreach t in array array['organizations','positions','memberships','membership_positions','account_directory'] loop
    if pg_catalog.to_regclass('public.'||t) is not null then
      execute pg_catalog.format('select count(*) from public.%I',t) into n;
      raise notice 'public.%: % rows',t,n;
    else
      raise notice 'public.%: absent',t;
    end if;
  end loop;
  if pg_catalog.to_regclass('auth.users') is not null then
    select count(*) into n from auth.users;
    raise notice 'auth.users: % rows',n;
  else
    raise notice 'auth.users absent; not a Supabase-compatible target';
  end if;
end;
$counts$;
