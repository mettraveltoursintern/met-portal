-- M01.10.3.2: staging-only managed REST configuration record.
-- Already applied to staging as migration 20261214094216.
-- Do not replay on cloud or production without separate review.
begin;
do $pre$ begin
if current_database()<>'postgres' or exists(select 1 from auth.users) or exists(select 1 from core.organizations) then raise exception 'Not empty staging'; end if;
if (select count(*) from pg_views where schemaname='met_api')<>14 or exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='met_api') or exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='met_api' and c.relkind in ('r','p','m','f')) then raise exception 'Unexpected API surface'; end if;
if exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='met_api' and c.relkind='v' and not coalesce(c.reloptions @> array['security_invoker=true','security_barrier=true'],false)) then raise exception 'Unprotected view'; end if;
if exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace cross join (values ('anon'),('authenticated'),('service_role')) r(role_name) where n.nspname='met_api' and c.relkind='v' and (has_table_privilege(r.role_name,c.oid,'INSERT,UPDATE,DELETE,TRUNCATE') or has_any_column_privilege(r.role_name,c.oid,'INSERT,UPDATE'))) then raise exception 'Unexpected write privilege'; end if;
if has_schema_privilege('anon','met_api','USAGE') then raise exception 'Unexpected anonymous schema access'; end if;
end $pre$;
alter role authenticator in database postgres set pgrst.db_schemas = 'met_api';
notify pgrst, 'reload config';
notify pgrst, 'reload schema';
commit;
