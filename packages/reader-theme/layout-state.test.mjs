/** Unit tests for pre-paint/runtime layout and accessible token colors. */
import assert from "node:assert/strict";
import { calculateLayout } from "./layout-state.mjs";
import { ensureContrast } from "./code-contrast.mjs";
import test from "node:test";
test("clamps persisted preferences while preserving user's preferred width across breakpoints",()=>{
 const prefs={left:true,right:true,leftWidth:440,rightWidth:360};
 const narrow=calculateLayout(prefs,true,1200,1185);
 assert.ok(narrow.width.left+narrow.width.right<=1185-580);
 assert.equal(narrow.prefs.rightWidth,360);
 const wide=calculateLayout(narrow.prefs,true,1920,1905);
 assert.equal(wide.width.left,440);assert.equal(wide.width.right,360);
});
test("no outline, mobile, corrupt preferences, closed rail",()=>{
 const x=calculateLayout({left:"invalid",right:false,leftWidth:999,rightWidth:"x"},false,1024,1009);
 assert.deepEqual(x.open,{left:true,right:false});assert.equal(x.prefs.leftWidth,440);
 assert.equal(x.prefs.rightWidth,216);
 assert.deepEqual(calculateLayout(null,true,390,390).open,{left:false,right:false});
 assert.deepEqual(calculateLayout({left:false},true,1440,1425).open,{left:false,right:true});
});
test("only failed contrast colors are adjusted",()=>{
 assert.notEqual(ensureContrast("#d73a49","#f4f5f6"),"#d73a49");
 assert.notEqual(ensureContrast("#6a737d","#292b30"),"#6a737d");
 assert.equal(ensureContrast("#245b94","#f4f5f6"),"#245b94");
});
