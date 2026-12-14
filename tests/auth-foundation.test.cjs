const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const vm = require("node:vm");
function load(file) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(path.join(__dirname, "../src/lib/auth-foundation", file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  }).outputText;
  vm.runInNewContext(code, { exports, URL, URLSearchParams, Headers, Request, Response, AbortSignal, fetch, Date, JSON, require: name => { if (name === "./provider") return load("provider.ts"); throw Error("Unexpected import: " + name); } });
  return exports;
}
const { readAuthConfig } = load("config.ts");
const { verifyIdentity, signIn, revokeSession, validToken } = load("provider.ts");
const env = {
  MET_RUNTIME_MODE: "protected-staging", MET_STAGING_AUTH_ENABLED: "true",
  MET_APP_URL: "https://isolated-met-staging.example.com",
  MET_STAGING_SUPABASE_URL: "https://isolatedtest.supabase.co",
  MET_STAGING_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic123456789"
};
const cfg = readAuthConfig(env);
const token = "test.header.signature";
const user = { id: "11111111-1111-4111-8111-111111111111", email: "synthetic@example.invalid", email_confirmed_at: "2026-12-14T00:00:00Z", is_anonymous: false };
const row = { organization_id: "22222222-2222-4222-8222-222222222222", membership_id: "33333333-3333-4333-8333-333333333333", code: "TEST", display_name: "Synthetic workspace", extra: "never delivered" };
const json = (value, status=200) => new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } });
const plain = value => JSON.parse(JSON.stringify(value));
function mock({ auth = user, rows = [row], tokenResponse = { access_token: token, refresh_token: "discard-me", expires_in: 3600 }, tokenStatus = 200, userStatus = 200, restStatus = 200, logoutStatus = 204 } = {}) {
  const calls = [];
  const transport = async (url, init) => {
    calls.push({ url, init });
    if (url.includes("/token?")) return json(tokenResponse, tokenStatus);
    if (url.endsWith("/auth/v1/user")) return json(auth, userStatus);
    if (url.includes("/rest/v1/my_workspaces?")) return json(rows, restStatus);
    if (url.includes("/logout?")) return new Response(null, { status: logoutStatus });
    throw Error("Unexpected provider call");
  };
  return { calls, transport };
}
test("protected staging requires explicit configuration; rejects demo/live/secret-key targets", () => {
  assert.ok(cfg);
  for (const override of [{ MET_RUNTIME_MODE: "demo" }, { MET_STAGING_AUTH_ENABLED: "false" },
    { MET_STAGING_SUPABASE_URL: "https://lptmdnmiwlixsxiwwzvi.supabase.co" },
    { MET_APP_URL: "https://met-portal.vercel.app" }, { MET_APP_URL: "http://staging.example.com" },
    { MET_STAGING_SUPABASE_URL: "https://evil.example.com" }, { MET_STAGING_SUPABASE_PUBLISHABLE_KEY: "sb_secret_invalid" }]) {
    assert.equal(readAuthConfig({ ...env, ...override }), null);
  }
});
test("login calls provider user then scoped view, strips refresh token and extra fields", async () => {
  const m = mock();
  const result = await signIn(cfg, user.email, "sample-only", m.transport);
  assert.equal(result.ok, true);
  assert.equal(result.value.maxAge, 900);
  assert.deepEqual(plain(result.value.identity), { email: user.email, workspaces: [{ organization_id: row.organization_id, membership_id: row.membership_id, code: row.code, display_name: row.display_name }] });
  assert.equal(result.value.refresh_token, undefined);
  assert.equal(m.calls.length, 3);
  assert.match(m.calls[0].url, /grant_type=password$/);
  assert.equal(m.calls[1].init.headers.get("Authorization"), "Bearer " + token);
  assert.equal(m.calls[2].init.headers.get("Accept-Profile"), "met_api");
  for (const c of m.calls) { assert.equal(c.init.cache, "no-store"); assert.equal(c.init.redirect, "error"); }
});
test("provider identity, empty membership, schema failure and malformed tokens fail closed", async () => {
  for (const [options, status] of [[{auth:{...user,email_confirmed_at:null}},401],[{auth:{...user,is_anonymous:true}},401],
    [{auth:{...user,banned_until:"2999-01-01"}},401],[{rows:[]},403],[{rows:[{...row,membership_id:"invalid"}]},503],
    [{restStatus:403},503],[{userStatus:401},401]]) {
    const m = mock(options);
    assert.deepEqual(plain(await verifyIdentity(cfg, token, m.transport)), { ok: false, status });
  }
  const m = mock();
  assert.equal(validToken("malformed"), false);
  assert.deepEqual(plain(await verifyIdentity(cfg, "malformed", m.transport)), { ok:false,status:401 });
  assert.equal(m.calls.length, 0);
});
test("failed membership check after sign-in revokes session and returns no token", async () => {
  const m = mock({ rows: [] });
  assert.deepEqual(plain(await signIn(cfg, user.email, "sample", m.transport)), {ok:false,status:403});
  assert.match(m.calls.at(-1).url, /logout\?scope=local$/);
});
test("invalid credentials and provider/network failure remain generic", async () => {
  assert.deepEqual(plain(await signIn(cfg,user.email,"sample",mock({tokenStatus:400}).transport)),{ok:false,status:401});
  assert.deepEqual(plain(await verifyIdentity(cfg,token,async()=>{throw Error("network failure")})),{ok:false,status:503});
  assert.equal(await revokeSession(cfg,token,mock({logoutStatus:503}).transport),false);
});
test("source guards preserve public demo and keep credential state out of localStorage", () => {
  const read = file => fs.readFileSync(path.join(__dirname,"..",file),"utf8");
  const route = read("src/app/api/foundation/session/route.runtime.ts");
  assert.match(route,/httpOnly: true, secure: true, sameSite: "strict"/);
  assert.match(route,/req\.headers\.get\("origin"\) !== config\.origin/);
  assert.match(route,/private, no-store/);
  assert.doesNotMatch(route,/localStorage|service_role|refresh_token/);
  assert.match(read("next.config.ts"),/Protected staging requires server runtime/);
  assert.match(read("src/app/(dashboard)/layout.tsx"),/if \(protectedStaging\) redirect\("\/login"\)/);
  assert.match(read("src/app/(account)/account/page.tsx"),/if \(protectedStaging\) redirect\("\/login"\)/);
  assert.match(read("src/app/(auth)/signup/page.tsx"),/Public registration is disabled/);
  assert.match(read("database/drafts/m01-auth-workspaces.sql"),/security_invoker=true/);
});

const { readDirectory } = load("memberships.ts");
const { readPeople, isPeopleKind } = load("people.ts");
const org = row.organization_id;
const otherOrg = "44444444-4444-4444-8444-444444444444";
const employee = "55555555-5555-4555-8555-555555555555";
const memberRow = { organization_id: org, id: row.membership_id, employee_id: employee, status: "active", row_version: 1, private_note: "not returned" };
const personRow = { organization_id: org, id: employee, employee_code: "SAMPLE", full_name: "Synthetic employee", primary_department_id: null, status: "active", row_version: 1, work_email: "private@example.invalid" };
function directoryMock({ access = [{organization_id:org,can_manage:true,can_invite:false}], fresh = access, members = [memberRow], people = [personRow] } = {}) {
  let checks = 0;
  const calls = [];
  const transport = async (url,init) => {
    const u = new URL(url);
    calls.push({url:u,init});
    if (u.pathname === "/auth/v1/user") return json(user);
    if (u.pathname === "/rest/v1/my_workspaces") return json([row]);
    if (u.pathname === "/rest/v1/membership_access") return json(checks++ ? fresh : access);
    if (u.pathname === "/rest/v1/membership_directory") return json(members);
    if (u.pathname === "/rest/v1/employee_directory") return json(people);
    throw Error("Unexpected directory request");
  };
  return { transport,calls };
}
test("directory rejects unrelated organization before fetching protected records",async()=>{
  const m=directoryMock();
  assert.deepEqual(plain(await readDirectory(cfg,token,otherOrg,m.transport)),{ok:false,status:403});
  assert.deepEqual(plain(await readPeople(cfg,token,otherOrg,"employees",m.transport)),{ok:false,status:403});
  assert.equal(m.calls.length,4);
  assert.ok(m.calls.every(c=>!c.url.pathname.includes("directory")));
});
test("membership directory projects fields and never requests invitations without permission",async()=>{
  const m=directoryMock();
  const result=await readDirectory(cfg,token,org,m.transport);
  assert.equal(result.ok,true);
  assert.deepEqual(plain(result.value),{canManage:true,canInvite:false,members:[{id:row.membership_id,employee_id:employee,status:"active",row_version:1}],invitations:[],truncated:false});
  assert.equal(m.calls.some(c=>c.url.pathname.includes("invitation_directory")),false);
  assert.equal(m.calls.filter(c=>c.url.pathname.endsWith("membership_access")).length,2);
});
test("membership directory fails closed after permission revocation or wrong-org response",async()=>{
  const revoked=directoryMock({fresh:[{organization_id:org,can_manage:false,can_invite:false}]});
  assert.deepEqual(plain(await readDirectory(cfg,token,org,revoked.transport)),{ok:false,status:403});
  const wrong=directoryMock({members:[{...memberRow,organization_id:otherOrg}]});
  assert.deepEqual(plain(await readDirectory(cfg,token,org,wrong.transport)),{ok:false,status:503});
});
test("personnel directory uses fixed projection and bounded no-store reads",async()=>{
  const m=directoryMock({people:Array.from({length:101},()=>personRow)});
  const result=await readPeople(cfg,token,org,"employees",m.transport);
  assert.equal(result.ok,true);
  assert.equal(result.value.rows.length,100);
  assert.equal(result.value.truncated,true);
  assert.equal(result.value.rows[0].work_email,undefined);
  const call=m.calls.at(-1);
  assert.equal(call.url.searchParams.get("organization_id"),"eq."+org);
  assert.equal(call.url.searchParams.get("limit"),"101");
  assert.equal(call.init.cache,"no-store");
  assert.equal(call.init.redirect,"error");
});
test("personnel directory rejects unknown kind, wrong org and invalid fields",async()=>{
  const m=directoryMock();
  assert.equal(isPeopleKind("__proto__"),false);
  assert.deepEqual(plain(await readPeople(cfg,token,org,"__proto__",m.transport)),{ok:false,status:403});
  assert.equal(m.calls.length,0);
  for(const people of [[{...personRow,organization_id:otherOrg}],[{...personRow,row_version:0}],[{...personRow,status:"unknown"}]]){
    const bad=directoryMock({people});
    assert.deepEqual(plain(await readPeople(cfg,token,org,"employees",bad.transport)),{ok:false,status:503});
  }
});
