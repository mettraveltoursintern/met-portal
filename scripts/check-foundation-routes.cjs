const assert=require("node:assert/strict");
const fs=require("node:fs");
const mode=process.argv[2];
assert.ok(["demo","protected-staging"].includes(mode));
const manifest=JSON.parse(fs.readFileSync(".next/server/app-paths-manifest.json","utf8"));
const actual=Object.keys(manifest).filter(k=>k.startsWith("/api/foundation/")).sort();
const expected=mode==="protected-staging"?["/api/foundation/memberships/route","/api/foundation/people/route","/api/foundation/session/route"]:[];
assert.deepEqual(actual,expected);
console.log(mode+": expected foundation route manifest verified");
