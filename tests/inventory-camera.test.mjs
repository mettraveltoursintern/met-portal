import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {captureConstraints,canRetryCapture,focusAndZoom,clampZoom,cameraControlConstraints,readerTracks,stopTracks} from "../src/lib/inventory/camera.mjs";

test("rear camera defaults and exact selected device retain optional resolution",()=>{
 assert.deepEqual(captureConstraints(),{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}});
 assert.deepEqual(captureConstraints("lens-a"),{deviceId:{exact:"lens-a"},width:{ideal:1920},height:{ideal:1080}});
 assert.deepEqual(captureConstraints("lens-a",false),{deviceId:{exact:"lens-a"}});
 assert.equal(canRetryCapture({name:"OverconstrainedError"}),true);
 assert.equal(canRetryCapture("Error getting userMedia, error = OverconstrainedError"),true);
 assert.equal(canRetryCapture({name:"NotAllowedError"}),false);
});
test("optional focus and zoom controls require advertised capabilities",()=>{
 assert.deepEqual(focusAndZoom(undefined),{focus:false,zoom:null});
 assert.deepEqual(focusAndZoom({focusMode:["manual"],zoom:{min:1,max:1}}),{focus:false,zoom:null});
 const c=focusAndZoom({focusMode:["manual","continuous"],zoom:{min:1,max:3,step:.1}});
 assert.deepEqual(c,{focus:true,zoom:{min:1,max:3,step:.1}});
 assert.equal(clampZoom(1.24,c.zoom),1.2);assert.equal(clampZoom(10,c.zoom),3);assert.equal(clampZoom(NaN,c.zoom),null);
});
test("camera adjustments preserve capture and unrelated advanced constraints",()=>{
 const previous={deviceId:{exact:"rear"},width:{ideal:1920},advanced:[{torch:true,zoom:1},{focusMode:"manual"}]};
 assert.deepEqual(cameraControlConstraints(previous,true,2),{deviceId:{exact:"rear"},width:{ideal:1920},advanced:[{torch:true},{focusMode:"continuous",zoom:2}]});
 assert.deepEqual(cameraControlConstraints(previous,false,null),{deviceId:{exact:"rear"},width:{ideal:1920},advanced:[{torch:true}]});
});
test("track fallback deduplicates tracks and continues after a failed stop",()=>{
 let stopped=0;const t={stop(){stopped++}},bad={stop(){throw Error("already stopped")}};
 const reader={querySelectorAll(){return [{srcObject:{getTracks:()=>[t,bad]}},{srcObject:{getTracks:()=>[t]}}]}};
 assert.equal(readerTracks(reader).length,2);stopTracks(readerTracks(reader));assert.equal(stopped,1);assert.deepEqual(readerTracks(null),[]);
});
test("reader remains measurable before video is inserted",()=>{
 const css=readFileSync(new URL("../src/app/(dashboard)/hr/inventory/AssetManagementDialog.module.css",import.meta.url),"utf8");
 assert.doesNotMatch(css,/\.reader:empty\s*\{[^}]*display\s*:\s*none/);
 const component=readFileSync(new URL("../src/app/(dashboard)/hr/inventory/AssetCamera.tsx",import.meta.url),"utf8");
 assert.match(component,/element\.clientWidth<1/);assert.match(component,/videoConstraints:captureConstraints/);
});
