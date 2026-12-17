const {test}=require("node:test");
const assert=require("node:assert/strict");
const m=require("../src/lib/project-management/model.ts");
test("seed and dates",()=>{const w=m.seedWorkspace();assert.equal(m.validateWorkspace(w),null);assert.equal(m.validDate("2026-02-30"),false);assert.equal(m.validDate("2028-02-29"),true);assert.equal(m.businessDate(new Date("2026-12-13T16:00:00Z")),"2026-12-14");assert.equal(m.metrics(w.tasks,w.tasks,"2026-12-14").progress,39);assert.equal(m.overdue(w.tasks[5],"2026-12-12"),false);assert.equal(m.overdue(w.tasks[5],"2026-12-13"),true);});
test("graph and completed prerequisite validation",()=>{const w=m.seedWorkspace();w.tasks[1].dependencies=["demo-3"];assert.match(m.validateWorkspace(w),/Circular/);const x=m.seedWorkspace();x.tasks[2].progress=100;x.tasks[2].completedAt="2026-12-14T00:00:00Z";assert.match(m.validateWorkspace(x),/prerequisites/);const y=m.seedWorkspace();y.tasks[2].dependencies=["demo-6"];assert.match(m.validateWorkspace(y),/same project/);});
test("progress range and inactive task rules",()=>{const w=m.seedWorkspace();w.tasks[1].progress=101;assert.match(m.validateWorkspace(w),/Progress/);const x=m.seedWorkspace();x.tasks[5].workflow="cancelled";assert.equal(m.overdue(x.tasks[5],"2026-12-14"),false);assert.equal(m.status(x.tasks[5],x.tasks),"Cancelled");assert.equal(m.metrics([],x.tasks,"2026-12-14").progress,null);assert.equal(m.csvCell("=1+1"),"\"'=1+1\"");});

test("moving preserves duration and resize cannot reverse dates",()=>{const t=m.seedWorkspace().tasks[1];assert.deepEqual(m.shiftSchedule(t,"move",3),{start:"2026-12-12",end:"2026-12-19"});assert.deepEqual(m.shiftSchedule(t,"start",99),{start:t.end,end:t.end});assert.deepEqual(m.shiftSchedule(t,"end",-99),{start:t.start,end:t.start});const done=m.seedWorkspace().tasks[0];assert.deepEqual(m.shiftSchedule(done,"move",3),{start:done.start,end:done.end});});
test("milestone single date and old workspace compatibility",()=>{const w=m.seedWorkspace();assert.equal(m.validateWorkspace(w),null);const t=w.tasks[1];t.milestone=true;assert.match(m.validateWorkspace(w),/single date/);t.end=t.start;assert.equal(m.validateWorkspace(w),null);assert.deepEqual(m.shiftSchedule(t,"move",2),{start:"2026-12-11",end:"2026-12-11"});});
test("schedule warning includes downstream overlap",()=>{const w=m.seedWorkspace();const t=w.tasks[1];assert.equal(m.scheduleWarnings(t,w.tasks).length,0);assert.ok(m.scheduleWarnings({...t,end:"2026-12-18"},w.tasks).some(x=>x.includes("T-003")));});

test("deleting task unlinks prerequisites and preserves other tasks",()=>{
 const w=m.seedWorkspace(),stamp="2026-12-17T00:00:00Z";
 const next=m.removeTask(w,"demo-2",stamp);
 assert.equal(next.tasks.length,7);
 assert.equal(next.tasks.some(t=>t.id==="demo-2"),false);
 assert.equal(next.projects.length,2);
 const successor=next.tasks.find(t=>t.id==="demo-3");
 assert.deepEqual(successor.dependencies,[]);
 assert.equal(successor.revision,2);
 assert.equal(successor.updatedAt,stamp);
 assert.equal(successor.start,w.tasks[2].start);
 assert.equal(successor.progress,w.tasks[2].progress);
 assert.equal(m.status(successor,next.tasks),"Pending");
 assert.deepEqual(next.tasks.find(t=>t.id==="demo-4").dependencies,["demo-3"]);
 assert.equal(next.tasks.find(t=>t.id==="demo-4"),w.tasks[3]);
 assert.deepEqual(w.tasks[2].dependencies,["demo-2"]);
 assert.equal(m.validateWorkspace(next),null);
 assert.equal(m.removeTask(w,"missing",stamp),w);
});
test("delete project cascades only within the project, including empty projects",()=>{
 const w=m.seedWorkspace();
 const next=m.removeProject(w,"demo-event");
 assert.deepEqual(next.projects.map(p=>p.id),["demo-operations"]);
 assert.deepEqual(next.tasks,w.tasks.filter(t=>t.projectId==="demo-operations"));
 assert.equal(m.validateWorkspace(next),null);
 const withEmpty={...w,projects:[...w.projects,{id:"empty",name:"Empty",description:"",revision:1}]};
 const withoutEmpty=m.removeProject(withEmpty,"empty");
 assert.deepEqual(withoutEmpty,w);
 assert.equal(m.removeProject(w,"missing"),w);
 const none=m.removeProject(next,"demo-operations");
 assert.deepEqual(none.tasks,[]);
 assert.deepEqual(none.projects,[]);
 assert.equal(m.validateWorkspace(none),null);
 assert.equal(w.tasks.length,8);
});
