import test from "node:test";
import assert from "node:assert/strict";
import {makeAssetReference,labelProblem,code128Symbols,barcodeShape,qrShape} from "../src/lib/inventory/labels.mjs";

test("new reference is repeatable, uppercase, and avoids existing codes",()=>{
 const id="a1234567-89ab-4cde-8fab-0123456789ab";
 const first=makeAssetReference(id,[]);
 assert.equal(first,"MET-AST-A123456789AB");
 assert.notEqual(makeAssetReference(id,[first.toLowerCase()]),first);
});
test("Code 128 B start, checksum and stop",()=>{
 assert.deepEqual(code128Symbols("AB"),[104,33,34,102,106]);
 const bar=barcodeShape("AB");
 assert.equal(bar.width,77);
 assert.ok(bar.path.startsWith("M10 0h2"));
});
test("QR symbol is deterministic with four-module quiet zone",()=>{
 const qr=qrShape("EQ-IT-0001");
 assert.ok(qr.width>=29);
 assert.ok(qr.path.startsWith("M4 4"));
 assert.deepEqual(qr,qrShape("EQ-IT-0001"));
 assert.notDeepEqual(qr,qrShape("EQ-IT-0002"));
});
test("invalid or oversize codes never silently generate mislabeled symbols",()=>{
 for(const code of ["","a".repeat(25),"漢字"," ABC","ABC\n"]){
  assert.ok(labelProblem(code));assert.throws(()=>barcodeShape(code));assert.throws(()=>qrShape(code));
 }
});
