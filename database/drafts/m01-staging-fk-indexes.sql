begin;
-- M01.10.3.1 additive foreign-key indexes; empty staging / isolated CI only.
-- No privilege, policy, constraint, record or existing index changes.
set local lock_timeout = '5s';
set local statement_timeout = '30s';
lock table identity.invitations, identity.role_grants in share mode;
do $pre$
begin
  if exists (select 1 from auth.users) or exists (select 1 from core.organizations)
     or exists (select 1 from identity.invitations) or exists (select 1 from identity.role_grants) then
    raise exception 'Not an empty foundation environment; review index deployment separately';
  end if;
  if (select count(*) from pg_constraint c where c.contype='f' and c.convalidated and
     ((c.conrelid='identity.invitations'::regclass and c.conname in (
      'invitations_organization_id_accepted_membership_id_fkey',
      'invitations_organization_id_employee_id_fkey',
      'invitations_organization_id_invited_by_membership_id_fkey'))
      or (c.conrelid='identity.role_grants'::regclass and c.conname='role_grants_organization_id_department_id_fkey'))) <> 4 then
    raise exception 'Expected validated foreign keys missing';
  end if;
end;
$pre$;
create index invitations_accepted_membership_idx on identity.invitations (organization_id, accepted_membership_id);
create index invitations_employee_idx on identity.invitations (organization_id, employee_id);
create index invitations_inviter_idx on identity.invitations (organization_id, invited_by_membership_id);
create index role_grants_department_idx on identity.role_grants (organization_id, department_id);
do $verify$
declare n integer;
begin
  select count(*) into n
  from (values
   ('identity.invitations'::regclass,'invitations_accepted_membership_idx','accepted_membership_id'),
   ('identity.invitations'::regclass,'invitations_employee_idx','employee_id'),
   ('identity.invitations'::regclass,'invitations_inviter_idx','invited_by_membership_id'),
   ('identity.role_grants'::regclass,'role_grants_department_idx','department_id')
  ) as expected(rel,index_name,column_name)
  join pg_class ic on ic.relname=expected.index_name and ic.relnamespace='identity'::regnamespace
  join pg_index i on i.indexrelid=ic.oid and i.indrelid=expected.rel
  join pg_am am on am.oid=ic.relam and am.amname='btree'
  join pg_attribute org on org.attrelid=expected.rel and org.attname='organization_id'
  join pg_attribute fk on fk.attrelid=expected.rel and fk.attname=expected.column_name
  where i.indisvalid and i.indisready and not i.indisunique and i.indpred is null
    and i.indexprs is null and i.indnkeyatts=2 and i.indkey[0]=org.attnum and i.indkey[1]=fk.attnum;
  if n<>4 then raise exception 'Four valid covering indexes required; roll back'; end if;
end;
$verify$;
commit;
