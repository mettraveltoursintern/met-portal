-- M01.2 synthetic regression tests. Local disposable database only.
-- Apply M01.1 then M01.2, then run this script with psql -X -v ON_ERROR_STOP=1.
-- This script creates only synthetic rows, including two temporary auth.users rows.
-- No network calls, real credentials, sign-ins or email sends. Everything rolls back.
begin;
do $test$
declare
 org uuid; d1 uuid; d2 uuid; d3 uuid; p1 uuid; p2 uuid;
 e1 uuid; e2 uuid; e3 uuid; a1 uuid; a2 uuid; a3 uuid; a4 uuid; line_id uuid;
 auth1 uuid:=gen_random_uuid(); auth2 uuid:=gen_random_uuid(); profile1 uuid; profile2 uuid;
 m1 uuid; m2 uuid; r uuid; g uuid; inv uuid; wrong_inv uuid;
 v bigint; before_at timestamptz; after_at timestamptz; created timestamptz;
 role_name text;
begin
 foreach role_name in array array['anon','authenticated','service_role'] loop
   if has_schema_privilege(role_name,'met_integrity','USAGE') or
      has_table_privilege(role_name,'met_integrity.relationship_guard','SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') or
      has_function_privilege(role_name,'met_integrity.validate_relationships()','EXECUTE')
   then raise exception 'Integrity helper exposed to %',role_name; end if;
 end loop;
 insert into core.organizations(code,legal_name,display_name,status,row_version,created_at)
   values('INT_TEST','Synthetic','Synthetic','active',999,'2000-01-01') returning id,row_version,created_at into org,v,created;
 if v<>1 or created='2000-01-01'::timestamptz then raise exception 'Insert metadata spoof accepted'; end if;
 begin
   update core.organizations set timezone='Not/A_Timezone' where id=org;
   raise exception 'Invalid timezone accepted';
 exception when check_violation then null; end;

 insert into core.departments(organization_id,code,name) values(org,'A','A') returning id,updated_at into d1,before_at;
 insert into core.departments(organization_id,code,name,parent_id) values(org,'B','B',d1) returning id into d2;
 insert into core.departments(organization_id,code,name,parent_id) values(org,'C','C',d2) returning id into d3;
 begin
   update core.departments set parent_id=d3 where id=d1;
   raise exception 'Indirect department cycle accepted';
 exception when check_violation then null; end;
 begin
   update core.departments set parent_id=case when id=d1 then d2 else d1 end where id in (d1,d2);
   raise exception 'Multi-row department cycle accepted';
 exception when check_violation then null; end;
 update core.departments set name='A edited',row_version=999,created_at='2000-01-01',updated_at='2000-01-01'
   where id=d1 and row_version=1 returning row_version,updated_at into v,after_at;
 if v<>2 or after_at<before_at then raise exception 'Update metadata not maintained'; end if;
 update core.departments set name='stale edit' where id=d1 and row_version=1;
 if found then raise exception 'Stale compare-and-swap unexpectedly succeeded'; end if;
 begin
   update core.departments set id=gen_random_uuid() where id=d3;
   raise exception 'Stable primary key changed';
 exception when check_violation then null; end;

 insert into core.positions(organization_id,department_id,code,title) values(org,d1,'P1','P1') returning id into p1;
 insert into core.positions(organization_id,department_id,code,title) values(org,d1,'P2','P2') returning id into p2;
 insert into core.employees(organization_id,employee_code,full_name,employment_type,hired_on,ended_on)
   values(org,'E1','Synthetic E1','test','2027-01-01','2027-12-31') returning id into e1;
 insert into core.employees(organization_id,employee_code,full_name,employment_type)
   values(org,'E2','Synthetic E2','test') returning id into e2;
 insert into core.employees(organization_id,employee_code,full_name,employment_type)
   values(org,'E3','Synthetic E3','test') returning id into e3;
 insert into core.employee_positions(organization_id,employee_id,position_id,starts_on,ends_on)
   values(org,e1,p1,'2027-01-01','2027-06-30') returning id into a1;
 insert into core.employee_positions(organization_id,employee_id,position_id,starts_on,ends_on)
   values(org,e1,p2,'2027-01-01','2027-12-31') returning id into a4;
 insert into core.employee_positions(organization_id,employee_id,position_id,starts_on,ends_on)
   values(org,e1,p1,'2027-07-01','2027-12-31');
 begin
   insert into core.employee_positions(organization_id,employee_id,position_id,starts_on,ends_on)
     values(org,e1,p1,'2027-06-30','2027-07-01');
   raise exception 'Overlapping assignment accepted';
 exception when check_violation then null; end;
 begin
   insert into core.employee_positions(organization_id,employee_id,position_id,starts_on)
     values(org,e1,p2,'2028-01-01');
   raise exception 'Assignment outside known employment interval accepted';
 exception when check_violation then null; end;
 begin
   update core.employees set ended_on='2027-06-30' where id=e1;
   raise exception 'Employment dates invalidated existing assignment';
 exception when check_violation then null; end;
 insert into core.employee_positions(organization_id,employee_id,position_id,starts_on)
   values(org,e2,p1,'2027-01-01') returning id into a2;
 insert into core.employee_positions(organization_id,employee_id,position_id,starts_on)
   values(org,e3,p1,'2027-01-01') returning id into a3;
 begin
   insert into core.reporting_lines(organization_id,subordinate_assignment_id,supervisor_assignment_id,starts_on,ends_on)
     values(org,a1,a4,'2027-01-01','2027-02-01');
   raise exception 'Employee reports to self through alternate position';
 exception when check_violation then null; end;
 insert into core.reporting_lines(organization_id,subordinate_assignment_id,supervisor_assignment_id,starts_on,ends_on)
   values(org,a1,a2,'2027-01-01','2027-03-31') returning id into line_id;
 insert into core.reporting_lines(organization_id,subordinate_assignment_id,supervisor_assignment_id,starts_on,ends_on)
   values(org,a2,a3,'2027-02-01','2027-05-31');
 begin
   insert into core.reporting_lines(organization_id,subordinate_assignment_id,supervisor_assignment_id,starts_on,ends_on)
     values(org,a3,a4,'2027-03-01','2027-04-30');
   raise exception 'Temporal reporting cycle accepted through alternate position';
 exception when check_violation then null; end;
 -- Non-overlapping reverse reporting is valid.
 insert into core.reporting_lines(organization_id,subordinate_assignment_id,supervisor_assignment_id,starts_on,ends_on)
   values(org,a2,a1,'2027-04-01','2027-06-30');
 begin
   insert into core.reporting_lines(organization_id,subordinate_assignment_id,supervisor_assignment_id,starts_on,ends_on)
     values(org,a1,a2,'2027-02-01','2027-03-01');
   raise exception 'Duplicate overlapping reporting interval accepted';
 exception when check_violation then null; end;
 begin
   update core.employee_positions set ends_on='2027-02-28' where id=a1;
   raise exception 'Shortened assignment invalidated reporting line';
 exception when check_violation then null; end;
 begin
   update core.reporting_lines set ends_on='2027-07-01' where id=line_id;
   raise exception 'Reporting outside assignment accepted';
 exception when check_violation then null; end;

 begin
   update core.employee_positions set position_id=p2 where id=a1;
   raise exception 'Historical assignment reassigned';
 exception when check_violation then null; end;
 begin
   update core.reporting_lines set supervisor_assignment_id=a3 where id=line_id;
   raise exception 'Historical reporting endpoints reassigned';
 exception when check_violation then null; end;

 -- Synthetic provider records only; no password, login, session or actual email.
 insert into auth.users(id,email,email_confirmed_at,is_anonymous,aud,role,created_at,updated_at)
   values(auth1,'m01-test-1@example.invalid',now(),false,'authenticated','authenticated',now(),now()),
         (auth2,'m01-test-2@example.invalid',null,false,'authenticated','authenticated',now(),now());
 insert into identity.user_profiles(auth_user_id,display_name,verified_email,status)
   values(auth1,'Synthetic confirmed','m01-test-1@example.invalid','active') returning id into profile1;
 insert into identity.user_profiles(auth_user_id,display_name,verified_email)
   values(auth2,'Synthetic unconfirmed','m01-test-2@example.invalid') returning id into profile2;
 begin
   update identity.user_profiles set status='active' where id=profile2;
   raise exception 'Unconfirmed provider activated';
 exception when check_violation then null; end;
 begin
   update identity.user_profiles set verified_email='wrong@example.invalid' where id=profile1;
   raise exception 'Incorrect provider email accepted';
 exception when check_violation then null; end;
 insert into identity.memberships(organization_id,user_profile_id,employee_id,status,joined_at)
   values(org,profile1,e1,'active',clock_timestamp()) returning id into m1;
 insert into identity.memberships(organization_id,user_profile_id) values(org,profile2) returning id into m2;
 begin
   update identity.memberships set status='active',joined_at=clock_timestamp() where id=m2;
   raise exception 'Inactive profile membership activated';
 exception when check_violation then null; end;
 begin
   update identity.memberships set employee_id=e2 where id=m1;
   raise exception 'Membership reassigned to another employee';
 exception when check_violation then null; end;
 update identity.memberships set status='suspended' where id=m1;
 update identity.memberships set status='active' where id=m1;
 begin
   update identity.memberships set status='invited' where id=m1;
   raise exception 'Active membership moved backward to invited';
 exception when check_violation then null; end;

 insert into identity.roles(organization_id,code,name) values(org,'test.role','Test role') returning id into r;
 insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,granted_by_membership_id)
   values(org,m1,r,'organization',m1) returning id into g;
 begin
   update identity.role_grants set starts_at=starts_at+interval '1 day' where id=g;
   raise exception 'Grant terms rewritten';
 exception when check_violation then null; end;
 update identity.role_grants set revoked_at='2000-01-01' where id=g;
 if (select revoked_at from identity.role_grants where id=g)='2000-01-01'::timestamptz then raise exception 'Revocation timestamp spoofed'; end if;
 begin
   update identity.role_grants set revoked_at=null where id=g;
   raise exception 'Revoked role restored in place';
 exception when check_violation then null; end;
 insert into identity.role_grants(organization_id,membership_id,role_id,scope_type,granted_by_membership_id)
   values(org,m1,r,'organization',m1);

 insert into identity.invitations(organization_id,email,employee_id,expires_at,invited_by_membership_id)
   values(org,'m01-test-1@example.invalid',e1,clock_timestamp()+interval '1 day',m1) returning id into inv;
 insert into identity.invitations(organization_id,email,expires_at,invited_by_membership_id)
   values(org,'wrong@example.invalid',clock_timestamp()+interval '1 day',m1) returning id into wrong_inv;
 begin
   update identity.invitations set status='accepted',accepted_membership_id=m1 where id=wrong_inv;
   raise exception 'Invitation accepted by wrong email';
 exception when check_violation then null; end;
 begin
   update identity.invitations set status='expired' where id=inv;
   raise exception 'Premature invitation expiry accepted';
 exception when check_violation then null; end;
 update identity.invitations set status='accepted',accepted_membership_id=m1,accepted_at='2000-01-01' where id=inv;
 if (select accepted_at from identity.invitations where id=inv)='2000-01-01'::timestamptz then raise exception 'Acceptance timestamp spoofed'; end if;
 begin
   update identity.invitations set status='pending',accepted_membership_id=null,accepted_at=null where id=inv;
   raise exception 'Accepted invite reopened';
 exception when check_violation then null; end;
 update identity.memberships set status='ended',ended_at=clock_timestamp() where id=m1;
 begin
   update identity.memberships set status='active',ended_at=null where id=m1;
   raise exception 'Ended membership reactivated';
 exception when check_violation then null; end;
 raise notice 'M01.2 regression checks passed (synthetic transaction rolls back)';
end;
$test$;
rollback;
