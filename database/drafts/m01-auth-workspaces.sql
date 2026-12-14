-- M01.4 narrow read-only membership delivery, isolated review draft.
-- Apply only after M01.1–M01.3 pass SQL tests. Do not expose core/identity/met_authz.
begin;
create schema met_api;
revoke all on schema met_api from public,anon,authenticated,service_role;
create view met_api.my_workspaces with (security_invoker=true,security_barrier=true) as
 select o.id as organization_id,m.id as membership_id,o.code,o.display_name
 from core.organizations o join identity.memberships m on m.organization_id=o.id
 where m.id=met_authz.current_membership(o.id);
revoke all on met_api.my_workspaces from public,anon,authenticated,service_role;
grant usage on schema met_api to authenticated;
grant select on met_api.my_workspaces to authenticated;
-- No other schema or object exposure, no mutation privileges.
-- On a separately approved staging instance only, set Data API exposed schemas
-- to met_api alone (retire legacy public auth endpoints; verify dependencies).
-- API configuration and actual deployment are NOT performed by this draft.
commit;
