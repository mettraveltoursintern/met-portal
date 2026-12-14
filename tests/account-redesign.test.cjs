const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const vm = require("node:vm");
const src = fs.readFileSync(path.join(__dirname, "../src/lib/demo/account-export.ts"), "utf8");
const exportsObject = {};
vm.runInNewContext(ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, { exports: exportsObject });
const collect = exportsObject.collectDemoAccountExport;
const plain = value => JSON.parse(JSON.stringify(value));
test("only reads explicitly allowlisted demo account keys and strips unknown fields", () => {
  const storage = {
    "met-demo-account-v1": JSON.stringify([{ name: "Demo", darkMode: true, role: "administrator", password: "not-exported" }]),
    "met-demo-account-activity-v1": JSON.stringify([{ id: "e", at: "2026-12-14", text: "Updated profile", unrelated: "not-exported" }]),
    "met-demo-activity-log-v1": "[{\"action\":\"Viewed confidential document\"}]",
    "met-demo-employees-v1": "[]",
    "met-demo-document-index-v1": "[]"
  };
  const reads = [];
  const out = collect(key => { reads.push(key); return storage[key] ?? null; });
  assert.deepEqual(reads, ["met-demo-account-v1", "met-demo-account-activity-v1"]);
  assert.deepEqual(plain(out), {
    "met-demo-account-v1": [{ name: "Demo", darkMode: true }],
    "met-demo-account-activity-v1": [{ id: "e", at: "2026-12-14", text: "Updated profile" }]
  });
});
test("malformed or absent data cannot expand the export scope", () => {
  assert.deepEqual(plain(collect(() => "{broken")), {});
  assert.deepEqual(plain(collect(() => null)), {});
});
test("storage errors are propagated so the UI can report failure", () => {
  assert.throws(() => collect(() => { throw new Error("storage unavailable"); }), /storage unavailable/);
});
test("demo account controls and verification disclaimer survive conflict resolution", () => {
  const menu = fs.readFileSync(path.join(__dirname, "../src/components/shell/ProfileMenu.tsx"), "utf8");
  const signup = fs.readFileSync(path.join(__dirname, "../src/app/(auth)/signup/page.tsx"), "utf8");
  const account = fs.readFileSync(path.join(__dirname, "../src/components/data/AccountSettings.tsx"), "utf8");
  assert.match(menu, /setDemoRole/);
  assert.match(menu, /role === "administrator" && <Link[^\n]+\/administration\/activity-logs/);
  assert.match(signup, /Simulation only — no email has been sent/);
  assert.match(signup, /No account has been created/);
  assert.match(account, /collectDemoAccountExport/);
  assert.match(account, /Ctrl \+ K/);
  assert.doesNotMatch(account, /localStorage\.length|requests\.flatMap/);
});
