import test from "node:test";
import assert from "node:assert/strict";
import {recordId} from "./catalog.mjs";
import {LIMIT,canonicalSelection,selectionIds,makeManifest,readManifest,sharePath,inspectSelection,makePlan} from "./workbench-core.mjs";
const row=(repository,name="review",evidence="skill-intro-confirmed",branch="main")=>({repository,name,path:"skills/"+name+"/SKILL.md",url:"https://github.com/"+repository+"/blob/"+branch+"/skills/"+name+"/SKILL.md",category:"Testing and QA",branch,evidence});
const a=row("owner/one"),b=row("owner/two","testing"),c=row("owner/three","review"),d=row("owner/one","debug","path-confirmed");
test("manifest and shared URL round-trip ordered exact source IDs",()=>{
  const selected=[b,a,d],ids=selectionIds(selected);
  assert.deepEqual(readManifest(makeManifest(selected)),ids);
  const parsed=new URL(sharePath(selected),"https://example.com/");
  assert.deepEqual(parsed.searchParams.getAll("skill"),ids);
  assert.deepEqual(canonicalSelection([a,b,c,d],[...ids,ids[0],"bad"]).selected,selected);
  assert.deepEqual(canonicalSelection([a,b,c,d],[...ids,"bad"]).missing,["bad"]);
  assert.throws(()=>readManifest('{"schema":"bad","skills":[]}'),/Not a valid/);
  assert.throws(()=>readManifest(JSON.stringify({schema:"claude-field-guide-workbench-v1",skills:[{}]})),/Not a valid/);
});
test("stack enforces selection limit and skips unknown catalog IDs",()=>{
  const many=Array.from({length:LIMIT+2},(_,i)=>row("owner/one","skill-"+i));
  const result=canonicalSelection(many,selectionIds(many));
  assert.equal(result.selected.length,LIMIT);
  assert.equal(result.overflow,2);
});
test("conflicting folders, branches, and checkout names are not assigned copy commands",()=>{
  const e=row("owner/one","another","skill-intro-confirmed","next");
  const entries=inspectSelection([a,b,c,d,e]);
  assert.equal(entries[0].eligible,false);
  assert.equal(entries[1].eligible,true);
  assert.equal(entries[2].eligible,false);
  assert.equal(entries[3].eligible,false);
  assert.ok(entries[0].warnings.some(w=>w.includes("Duplicate")));
  assert.ok(entries[0].warnings.some(w=>w.includes("different branches")));
  const checkout=inspectSelection([row("a--b/c","one"),row("a/b--c","two")]);
  assert.ok(checkout.every(e=>!e.eligible&&e.warnings.some(w=>w.includes("checkout names"))));
});
test("plan contains only eligible copy examples, deduplicates clones and preserves order",()=>{
  const sameRepo=row("owner/one","test");
  const plan=makePlan([b,a,sameRepo,d],"bash","Build a feature");
  assert.equal((plan.match(/git clone --depth 1/g)||[]).length,2);
  assert.equal((plan.match(/cp -R/g)||[]).length,3);
  assert.ok(plan.includes("Path found only"));
  assert.ok(plan.includes("Build a feature"));
  assert.ok(plan.indexOf("1. **testing**")<plan.indexOf("2. **review**"));
  const conflict=makePlan([a,c],"powershell");
  assert.ok(!conflict.includes("Copy-Item"));
  assert.ok(conflict.includes("Duplicate candidate skill folder"));
  assert.ok(makePlan([b],"powershell").includes("Copy-Item -LiteralPath"));
  assert.throws(()=>makePlan([b],"other"),/Unsupported shell/);
});
