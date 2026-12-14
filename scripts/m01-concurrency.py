import subprocess, time, queue, threading
from m01_ci_common import sql, CMD
# Independent sessions. A writes and holds the guard; B must demonstrably wait.
sql("""insert into core.organizations(id,code,legal_name,display_name,status)
values('10000000-0000-4000-8000-000000000001','RACE','Synthetic race','Synthetic race','active');
insert into core.departments(id,organization_id,code,name) values
('10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','A','A'),
('10000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000001','B','B');
insert into core.employees(id,organization_id,employee_code,full_name,employment_type,status)
values('10000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000001','RACE','Synthetic','test','active');
insert into core.positions(id,organization_id,department_id,code,title)
values('10000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','RACE','Synthetic');
""")
def race(first, second, label):
    a = subprocess.Popen(CMD,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,bufsize=1)
    b = None
    try:
        a.stdin.write("begin; set local statement_timeout='20s'; "+first+"; select 'LOCKED';\n")
        a.stdin.flush()
        q=queue.Queue()
        threading.Thread(target=lambda:q.put(a.stdout.readline()),daemon=True).start()
        assert q.get(timeout=10).strip()=="LOCKED", "First transaction failed to acquire guard"
        b=subprocess.Popen(CMD,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
        b.stdin.write("set application_name='m01-race-b'; set statement_timeout='20s'; "+second+";\n")
        b.stdin.close()
        b.stdin=None
        deadline=time.monotonic()+8
        while time.monotonic()<deadline:
            if sql("select count(*) from pg_stat_activity where application_name='m01-race-b' and wait_event_type='Lock';")=="1": break
            if b.poll() is not None: raise AssertionError("Second transaction did not wait")
            time.sleep(.1)
        else: raise AssertionError("Lock wait not observed")
        a.stdin.write("commit;\n"); a.stdin.flush()
        ao,ae=a.communicate(timeout=10)
        assert a.returncode==0, "First transaction failed: "+ae[-500:]
        bo,be=b.communicate(timeout=15)
        assert b.returncode!=0 and "23514" in be, "Expected constraint failure after lock wait: "+be[-500:]
        print(label+": observed lock wait, first commit, second rejected (23514)")
    finally:
        for p in (a,b):
            if p and p.poll() is None: p.kill();p.wait()
race("update core.departments set parent_id='10000000-0000-4000-8000-000000000003' where id='10000000-0000-4000-8000-000000000002'",
     "update core.departments set parent_id='10000000-0000-4000-8000-000000000002' where id='10000000-0000-4000-8000-000000000003'","Department cycle")
assert sql("select count(*) from core.departments where organization_id='10000000-0000-4000-8000-000000000001' and parent_id is not null;")=="1"
base="insert into core.employee_positions(organization_id,employee_id,position_id,starts_on) values('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000005',"
race(base+"'2027-01-01')",base+"'2027-02-01')","Overlapping assignments")
assert sql("select count(*) from core.employee_positions where organization_id='10000000-0000-4000-8000-000000000001';")=="1"
print("Two independent-session concurrency cases passed")
