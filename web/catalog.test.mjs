import test from "node:test";
import assert from "node:assert/strict";
import { parseCsv, filterRecords, categoryCounts, safeSourceUrl, isReviewed, installationPlan, recordId, exportSavedCsv, publisherCounts } from "./catalog.mjs";
import { readFileSync } from "node:fs";

test("CSV parser keeps commas, quotes, CRLF and multiline values", () => {
  assert.deepEqual(parseCsv('\uFEFFname,note\r\n"a","hello, ""world""\nagain"\r\n'), [{name:"a",note:'hello, "world"\nagain'}]);
  assert.throws(() => parseCsv('a,b\n"broken'), /Unclosed/);
  assert.throws(() => parseCsv('a,b\n1\n'), /Malformed/);
});

const skills = [
  {name:"review-diff",category:"Software engineering",repository:"owner/one",path:"skills/review-diff/SKILL.md",url:"https://github.com/owner/one/blob/main/skills/review-diff/SKILL.md",evidence:"skill-intro-confirmed",note:"Review changes"},
  {name:"web-design",category:"Design and frontend",repository:"owner/two",path:"skills/web-design/SKILL.md",url:"https://github.com/owner/two/blob/main/skills/web-design/SKILL.md",evidence:"path-confirmed",note:"Design websites"}
];

test("search tolerates punctuation, combines terms, filters and sorts", () => {
  assert.deepEqual(filterRecords(skills,{mode:"skills",query:"review diff",reviewed:true}),[skills[0]]);
  assert.deepEqual(filterRecords(skills,{mode:"skills",query:"owner design"}),[skills[1]]);
  assert.deepEqual(filterRecords(skills,{mode:"skills",category:"Design and frontend",reviewed:true}),[]);
  assert.deepEqual(filterRecords(skills,{mode:"skills",sort:"name"}),skills);
});

test("category counts and evidence handle both modes", () => {
  const repos=[{repository:"owner/one",search_categories:"skills;coding;coding",evidence:"readme-intro"}];
  assert.deepEqual(categoryCounts(repos,"repos"),[["coding",1],["skills",1]]);
  assert.equal(isReviewed(repos[0],"repos"),true);
  assert.equal(isReviewed(skills[1],"skills"),false);
});

test("source links accept only matching GitHub source paths", () => {
  assert.equal(safeSourceUrl(skills[0],"skills"),skills[0].url);
  assert.equal(safeSourceUrl({...skills[0],url:"javascript:alert(1)"},"skills"),null);
  assert.equal(safeSourceUrl({...skills[0],url:"https://github.com/other/repo/blob/main/file"},"skills"),null);
});

test("full catalog can be parsed; sources, records, evidence and counts align", () => {
  const read = path => parseCsv(readFileSync(new URL("../catalog/" + path,import.meta.url),"utf8"));
  const manifest=JSON.parse(readFileSync(new URL("../catalog/manifest.json",import.meta.url),"utf8"));
  const records=manifest.skill_files.flatMap(path=>read(path.replace(/^catalog\//,"")));
  assert.equal(manifest.counts.skills,records.length);
  const repos = read("repositories.csv");
  const names = new Set(repos.map(row => row.repository.toLowerCase()));
  const ids = new Set(records.map(row => row.repository.toLowerCase()+"\0"+row.path));
  assert.equal(ids.size,records.length);
  assert.equal(names.size,repos.length);
  assert.ok(records.every(row=>names.has(row.repository.toLowerCase())));
  assert.ok(records.every(row=>safeSourceUrl(row,"skills")));
  assert.ok(categoryCounts(records,"skills").length > 0);
  const checked = filterRecords(records,{mode:"skills",reviewed:true});
  assert.equal(checked.length,records.filter(row=>row.evidence==="skill-intro-confirmed").length);
  assert.ok(checked.length > 0);
});

test("install plan uses exact safe source, folder and branch, with separate non-overwriting copies", ()=>{
  const row={...skills[0],branch:"main"};
  const plan=installationPlan(row);
  assert.equal(plan.folder,"skills/review-diff");
  assert.equal(plan.destination,".claude/skills/review-diff");
  assert.ok(plan.commands.powershell.clone.includes("git clone"));
  assert.ok(plan.commands.powershell.copy.includes("Copy-Item -LiteralPath"));
  assert.ok(plan.commands.powershell.copy.includes("Test-Path -LiteralPath"));
  assert.ok(plan.commands.bash.copy.includes("if [ ! -e"));
  const root=installationPlan({...row,path:"SKILL.md"});
  assert.equal(root.commands,null);
  assert.equal(installationPlan({...row,path:"../SKILL.md"}),null);
  assert.equal(installationPlan({...row,branch:"main; bad"}).commands,null);
  assert.equal(installationPlan({...row,url:"javascript:alert(1)"}),null);
});
test("publisher and local saved filters cooperate", ()=>{
  const ids=new Set([recordId(skills[1],"skills")]);
  assert.deepEqual(filterRecords(skills,{mode:"skills",publisher:"owner/one"}),[skills[0]]);
  assert.deepEqual(filterRecords(skills,{mode:"skills",savedOnly:true,savedIds:ids}),[skills[1]]);
  assert.deepEqual(publisherCounts(skills),[["owner/one",1],["owner/two",1]]);
  const exported=parseCsv(exportSavedCsv(skills,[],ids));
  assert.equal(exported.length,1);
  assert.equal(exported[0].name,skills[1].name);
});
