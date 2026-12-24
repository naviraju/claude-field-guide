import {parseCsv, filterRecords, recordId, categoryCounts, evidenceLabel, safeSourceUrl} from "./catalog.mjs";
import {LIMIT, canonicalSelection, selectionIds, makeManifest, readManifest, sharePath, inspectSelection, makePlan} from "./workbench-core.mjs";
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
const button=(label,cls,handler)=>{const b=el("button",cls,label);b.type="button";b.addEventListener("click",handler);return b;};
const link=(label,url)=>{const a=el("a","",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;};
const key="claude-field-guide-workbench-v1",savedKey="claude-field-guide-saved-v1";
let catalog=[],selected=[],visible=10,ready=false;
const status=message=>{$("action-status").textContent=message;};
function getLocal(k){try{const data=JSON.parse(localStorage.getItem(k)||"[]");return Array.isArray(data)?data:[];}catch{return [];}}
function persist(){try{localStorage.setItem(key,JSON.stringify(selectionIds(selected)));if(new URLSearchParams(location.search).has("skill")){history.replaceState(null,"",location.pathname);$("load-state").textContent="Stack saved locally on this device.";}}catch{status("Local storage unavailable. Export a manifest to keep this stack.");}}
function setSelection(ids,save=true){
  const result=canonicalSelection(catalog,ids);
  selected=result.selected;
  if(save)persist();
  render();
  return result;
}
function add(row){
  const id=recordId(row,"skills");
  if(selectionIds(selected).includes(id)||selected.length>=LIMIT)return;
  selected.push(row);persist();render();status(row.name+" added.");
}
function remove(id){selected=selected.filter(row=>recordId(row,"skills")!==id);persist();render();status("Skill removed.");}
function move(id,offset){
  const index=selected.findIndex(row=>recordId(row,"skills")===id),target=index+offset;
  if(index<0||target<0||target>=selected.length)return;
  [selected[index],selected[target]]=[selected[target],selected[index]];
  persist();render();status("Priority order updated.");
  const next=$("selected").querySelectorAll(".stack-entry")[target];
  if(next)next.querySelector(offset<0?".move-up":".move-down")?.focus();
}
function sourceHeading(row){
  const h=el("h3"),url=safeSourceUrl(row,"skills");
  h.append(url?link(row.name,url):el("span","",row.name));return h;
}
function badge(row){return el("span","tag"+(row.evidence==="skill-intro-confirmed"?" checked":""),evidenceLabel(row.evidence));}
function renderCandidates(){
  if(!ready)return;
  const matches=filterRecords(catalog,{mode:"skills",query:$("skill-search").value,category:$("category").value,reviewed:$("checked-only").checked});
  const box=$("candidates"),ids=new Set(selectionIds(selected));box.replaceChildren();
  $("matches").textContent=matches.length.toLocaleString("en-US")+" matches · showing "+Math.min(visible,matches.length).toLocaleString("en-US");
  for(const row of matches.slice(0,visible)){
    const id=recordId(row,"skills"),card=el("article","candidate"),top=el("div","candidate-top"),info=el("div");
    info.append(sourceHeading(row),el("p","",row.repository+" · "+row.category));
    const added=ids.has(id),addBtn=button(added?"Added":"＋ Add","add-btn",()=>add(row));
    addBtn.disabled=added||selected.length>=LIMIT;
    addBtn.setAttribute("aria-label",(added?"Added ":"Add ")+row.name+" from "+row.repository);
    top.append(info,addBtn);card.append(top,badge(row));
    if(row.note)card.append(el("p","",row.note));
    box.append(card);
  }
  if(!matches.length)box.append(el("p","empty","No skills match. Change the search or evidence filter."));
  $("more").hidden=matches.length<=visible;
}
function renderStack(){
  const entries=inspectSelection(selected),box=$("selected");box.replaceChildren();
  $("selected-count").textContent=selected.length+" / "+LIMIT;
  $("health").replaceChildren();
  if(entries.length){
    const eligible=entries.filter(e=>e.eligible).length;
    const strong=el("strong","",eligible+" candidate"+(eligible===1?"":"s")+" for generated review/copy examples");
    $("health").append(strong," · "+(entries.length-eligible)+" need manual review or conflict resolution. All sources still need full review.");
  }else box.append(el("p","empty","Add a skill from the search, import your saved list, or open a shared manifest."));
  for(const [i,entry] of entries.entries()){
    const {row,id,plan,warnings}=entry,card=el("article","stack-entry"),top=el("div","entry-top"),info=el("div"),controls=el("div","entry-controls");
    info.append(sourceHeading(row),el("p","",row.repository+" · "+row.category));
    const up=button("↑","move-btn move-up",()=>move(id,-1)),down=button("↓","move-btn move-down",()=>move(id,1)),del=button("Remove","move-btn",()=>remove(id));
    up.disabled=i===0;down.disabled=i===entries.length-1;
    up.setAttribute("aria-label","Move "+row.name+" earlier");down.setAttribute("aria-label","Move "+row.name+" later");del.setAttribute("aria-label","Remove "+row.name+" from stack");
    controls.append(up,down,del);top.append(info,controls);card.append(top,badge(row));
    if(row.note)card.append(el("p","",row.note));
    card.append(el("p","path",row.path));
    card.append(el("p","",plan?"Candidate destination: "+plan.destination:"Destination: follow upstream instructions"));
    for(const warning of warnings)card.append(el("p","attention",warning));
    const q=new URLSearchParams({q:row.name,publisher:row.repository,guide:id});
    const guide=el("a","text-btn","Open installation guide ↗");guide.href="./?"+q.toString();card.append(guide);
    box.append(card);
  }
  for(const id of ["clear","download-plan","copy-plan","download-json","share"])$(id).disabled=!selected.length;
  renderPlan();
}
function renderPlan(){$("preview").textContent=makePlan(selected,$("shell").value,$("project-brief").value);}
function render(){renderCandidates();renderStack();}
function download(name,text,type){
  const url=URL.createObjectURL(new Blob([text],{type})),a=el("a");
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function copy(text,success,showPlan=false){
  try{await navigator.clipboard.writeText(text);status(success);}
  catch{if(showPlan){$("plan-details").open=true;status("Clipboard unavailable. Copy directly from the plan preview.");}
    else status("Clipboard unavailable. Export the manifest instead.");}
}
function report(result,prefix){
  status(prefix+(result.missing.length?" "+result.missing.length+" unavailable reference(s) skipped.":"")+(result.overflow?" "+result.overflow+" over the "+LIMIT+"-skill limit skipped.":""));
}
async function initialize(){
  try{
    const response=await fetch("catalog/manifest.json");if(!response.ok)throw new Error("Manifest unavailable");
    const manifest=await response.json();
    catalog=(await Promise.all(manifest.skill_files.map(async path=>{const res=await fetch(path);if(!res.ok)throw new Error("Catalog file unavailable");return parseCsv(await res.text());}))).flat();
    $("total-skills").textContent=catalog.length.toLocaleString("en-US");
    for(const [category,count] of categoryCounts(catalog,"skills")){
      const option=el("option","",category+" ("+count.toLocaleString("en-US")+")");option.value=category;$("category").append(option);
    }
    $("shell").value=/Windows/i.test(navigator.userAgent)?"powershell":"bash";
    const params=new URLSearchParams(location.search),shared=params.has("skill");
    ready=true;
    for(const id of ["skill-search","category","checked-only","import-saved","import-json"])$(id).disabled=false;
    const result=setSelection(shared?params.getAll("skill"):getLocal(key),!shared);
    $("load-state").textContent=shared?"Shared stack opened. Make changes or export a manifest to keep it on this device.":"Catalog loaded. Your selection is stored only on this device.";
    if(shared||result.missing.length||result.overflow)report(result,selected.length+" skill(s) loaded.");
  }catch(error){$("load-state").textContent="Could not load the catalog. Refresh the page or browse the GitHub catalog.";console.error(error);}
}
for(const id of ["skill-search","category","checked-only"]){$(id).addEventListener(id==="skill-search"?"input":"change",()=>{visible=10;renderCandidates();});}
$("more").addEventListener("click",()=>{visible+=10;renderCandidates();});
$("clear").addEventListener("click",()=>{setSelection([]);status("Stack cleared.");});
$("import-saved").addEventListener("click",()=>{
  const saved=getLocal(savedKey).filter(id=>typeof id==="string"&&id.startsWith("skill:"));
  if(!saved.length){status("No saved skills yet. Save skills in the explorer or add them here.");return;}
  const result=setSelection([...selectionIds(selected),...saved]);report(result,selected.length+" skill(s) in stack.");
});
$("import-json").addEventListener("click",()=>$("file-input").click());
$("file-input").addEventListener("change",async()=>{
  const file=$("file-input").files?.[0];if(!file)return;
  try{if(file.size>50000)throw new Error("Manifest too large");
    const ids=readManifest(await file.text());
    const result=setSelection([...selectionIds(selected),...ids]);report(result,"Manifest merged; "+selected.length+" skill(s).");
  }catch(error){status("Could not import manifest: "+error.message);}
  finally{$("file-input").value="";}
});
$("shell").addEventListener("change",renderPlan);
$("project-brief").addEventListener("input",renderPlan);
$("download-plan").addEventListener("click",()=>{download("claude-skill-stack.md",makePlan(selected,$("shell").value,$("project-brief").value),"text/markdown;charset=utf-8");status("Plan download prepared.");});
$("copy-plan").addEventListener("click",()=>copy($("preview").textContent,"Plan copied.",true));
$("download-json").addEventListener("click",()=>{download("claude-skill-stack.json",makeManifest(selected),"application/json");status("Manifest download prepared.");});
$("share").addEventListener("click",()=>copy(new URL(sharePath(selected),location.href).href,"Share link copied. Only catalog skill references are included."));
initialize();
