import {readFileSync,writeFileSync} from "node:fs";
function renderDirectory(template, guide, manifest){
  const html = v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  const slug = name=>name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const groups=new Map(Object.keys(manifest.categories).map(k=>[k,[]]));
  let current="",seen=new Set();
  for(const line of guide.split(/\r?\n/)){
    if(line.startsWith("## ")){current=line.slice(3);if(!groups.has(current))throw Error("Unknown category: "+current);continue;}
    if(!line.startsWith("| ["))continue;
    const m=line.match(/^\| \[([^\]]+)\]\((https:\/\/github\.com\/[^ )]+)\) \| (.*?) \| \[([^\]]+)\]\((https:\/\/github\.com\/[^ )]+)\) \|$/);
    if(!m||!groups.has(current))throw Error("Invalid shortlist row: "+line);
    const [,name,url,note,repo,repoUrl]=m;
    if(repoUrl!=="https://github.com/"+repo||!url.startsWith(repoUrl+"/blob/")||!url.endsWith("/SKILL.md")||seen.has(url))throw Error("Invalid or duplicate source "+url);
    groups.get(current).push({name,url,note,repo,repoUrl});seen.add(url);
  }
  if(seen.size!==manifest.counts.checked_headers)throw Error("Shortlist count mismatch");
  const explorer=category=>"./?category="+encodeURIComponent(category);
  const purpose=Array.from(groups,([category,skills])=>`<a class="purpose-card" href="${html(skills.length?"#"+slug(category):explorer(category))}"><strong>${html(category)}</strong><span>${manifest.categories[category].toLocaleString("en-US")} catalog paths${skills.length?" · "+skills.length+" checked picks":""}</span></a>`).join("\n");
  const sections=Array.from(groups,([category,skills])=>skills.length?`<section id="${slug(category)}"><h2>${html(category)}</h2><a class="category-link" href="${html(explorer(category))}">See every ${html(category.toLowerCase())} skill in the explorer ↗</a><div class="skill-picks">\n${skills.map(s=>`<article class="skill-pick"><h3><a href="${html(s.url)}">${html(s.name)}</a></h3><p>${html(s.note)}</p><a class="source" href="${html(s.repoUrl)}">${html(s.repo)}</a></article>`).join("\n")}\n</div></section>`:"").filter(Boolean).join("\n");
  const summary=manifest.counts.skills.toLocaleString("en-US")+" indexed skill paths across "+manifest.counts.categories+" categories; "+seen.size+" selected skill headers checked.";
  return template.replace("@@SUMMARY@@",html(summary)).replace("@@PURPOSES@@",purpose).replace("@@SECTIONS@@",sections);
}

const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8").replace(/\r\n/g,"\n");
const generated=renderDirectory(read("scripts/directory-template.html.txt"),read("guides/skill-picks.md"),JSON.parse(read("catalog/manifest.json")));
if(process.argv.includes("--write"))writeFileSync(new URL("../directory.html",import.meta.url),generated);
else if(read("directory.html")!==generated){console.error("directory.html is out of date; run node scripts/build_search_directory.mjs --write");process.exitCode=1;}
else console.log("Search directory matches the canonical shortlist and manifest.");
