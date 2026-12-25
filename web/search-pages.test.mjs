import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const base="https://naviraju.github.io/claude-field-guide/";
const paths=["","directory.html","install.html","toolkits.html","workbench.html"];
test("sitemap lists exactly the canonical crawlable public pages",()=>{
  assert.deepEqual([...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]),paths.map(p=>base+p));
  const titles=new Set();
  for(const p of paths){
    const html=read(p||"index.html");
    assert.ok(html.includes('<link rel="canonical" href="'+base+p+'">'));
    assert.ok(html.includes('<meta name="robots" content="index, follow">'));
    const title=html.match(/<title>(.*?)<\/title>/)?.[1];
    assert.ok(title&&!titles.has(title));titles.add(title);
    assert.ok(html.includes('name="description"'));
  }
});
test("static directory exposes every curated skill and its original source link without JavaScript",()=>{
  const directory=read("directory.html"),manifest=JSON.parse(read("catalog/manifest.json"));
  const urls=[...directory.matchAll(/<h3><a href="(https:\/\/github\.com\/[^"]+\/SKILL\.md)"/g)].map(m=>m[1]);
  assert.equal(urls.length,manifest.counts.checked_headers);
  assert.equal(new Set(urls).size,urls.length);
  assert.equal((directory.match(/class="purpose-card"/g)||[]).length,manifest.counts.categories);
  assert.ok(!directory.includes("@@"));
  assert.ok(!directory.includes('<script'));
});
