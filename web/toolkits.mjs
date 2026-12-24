import { parseCsv, recordId } from "./catalog.mjs";
import { resolveToolkits, defaultSelection, guideUrl, buildPrompt, buildToolkitPlan } from "./toolkit-core.mjs";

const $=id=>document.getElementById(id);
const el=(tag,className,text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;};
const link=(text,href,className)=>{const a=el("a",className,text);a.href=href;return a;};
const number=n=>n.toLocaleString("en-US");
const storageKey="claude-field-guide-saved-v1";
const selections=new Map();
let toolkits=[],current=null,platform=/Windows/i.test(navigator.userAgent)?"powershell":"bash";

function selected(){return selections.get(current.id);}
function choose(kit){
  current=kit;
  if(!selections.has(kit.id))selections.set(kit.id,defaultSelection(kit));
  $("goal-picker").value=kit.id;
  const query=new URLSearchParams();query.set("goal",kit.id);
  history.replaceState(null,"",location.pathname+"?"+query.toString());
  for(const b of $("goal-list").querySelectorAll("button[data-goal]"))b.setAttribute("aria-pressed",String(b.dataset.goal===kit.id));
  render();
}
function update(){
  const ids=selected();
  const summary=$("selected-summary");
  summary.textContent=number(ids.size)+" / "+number(current.steps.length)+" selected";
  $("plan-preview-text").textContent=buildToolkitPlan(current,ids,platform);
  $("prompt-text").textContent=buildPrompt(current,ids);
  for(const node of $("kit-steps").querySelectorAll("[data-step]")){
    const active=ids.has(node.dataset.step);
    node.classList.toggle("selected",active);
    node.querySelector("input").checked=active;
  }
  for(const id of ["save-kit","copy-plan","download-plan","copy-prompt"])$(id).disabled=!ids.size;
}
function status(message){const node=$("plan-status");if(node)node.textContent=message;}
async function copy(text,success,button){
  try{ await navigator.clipboard.writeText(text);status(success); }
  catch{ status("Clipboard is unavailable. Open the preview and select the text to copy manually."); if(button?.id==="copy-plan")$("plan-preview").open=true; }
}
function download(){
  const text=buildToolkitPlan(current,selected(),platform);
  const url=URL.createObjectURL(new Blob([text],{type:"text/markdown;charset=utf-8"}));
  const a=el("a");a.href=url;a.download="claude-toolkit-"+current.id+".md";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  status("Setup plan download prepared.");
}
function save(){
  try{
    const old=JSON.parse(localStorage.getItem(storageKey)||"[]");
    const ids=new Set(Array.isArray(old)?old.filter(v=>typeof v==="string"):[]);
    const before=ids.size;
    for(const id of selected())ids.add(id);
    localStorage.setItem(storageKey,JSON.stringify([...ids]));
    status((ids.size-before)+" new skill(s) saved to this browser. "+ids.size+" total.");
  }catch{status("Local storage is unavailable; download the setup plan to keep your choices.");}
}
function makeStep(step,index){
  const row=step.record;
  const article=el("article","kit-step");article.dataset.step=step.id;
  article.append(el("span","step-number",String(index+1)));
  const body=el("div","");
  body.append(el("p","step-name",step.stage),el("h4","",row.name),el("p","step-source",row.repository),el("p","step-why",step.why));
  if(row.note)body.append(el("p","step-note",row.note));
  const tags=el("div","tags");tags.append(el("span","tag checked","Header checked"));
  if(step.optional)tags.append(el("span","tag","Optional · match your project"));
  body.append(tags);
  const source=link("Source ↗",row.url,"step-link");source.target="_blank";source.rel="noopener noreferrer";
  const guide=link("Installation guide →",guideUrl(step),"step-link");
  body.append(source,guide);article.append(body);
  const label=el("label","step-check");
  const input=el("input");input.type="checkbox";input.checked=selected().has(step.id);input.setAttribute("aria-label","Include "+row.name);
  input.addEventListener("change",()=>{if(input.checked)selected().add(step.id);else selected().delete(step.id);status("");update();});
  label.append(input,el("span","","Include"));article.append(label);return article;
}
function button(id,label,primary=false){
  const b=el("button",primary?"primary":"",label);b.type="button";b.id=id;return b;
}
function render(){
  const main=$("builder-main"); main.replaceChildren();
  const header=el("div","workflow-header");
  const top=el("div","");top.append(el("p","eyebrow",current.category.toUpperCase()),el("h2","",current.title),el("p","",current.description));
  const summary=el("span","selection-summary");summary.id="selected-summary";summary.setAttribute("role","status");
  header.append(top,summary);
  const heading=el("div","steps-heading");heading.append(el("h3","","Recommended steps"));
  const reset=el("button","action-button","Restore defaults");reset.type="button";reset.addEventListener("click",()=>{selections.set(current.id,defaultSelection(current));status("");update();});heading.append(reset);
  const steps=el("div","kit-steps");steps.id="kit-steps";
  for(const [i,step] of current.steps.entries())steps.append(makeStep(step,i));
  const panel=el("section","plan-panel");panel.append(el("h3","","Your implementation plan"),el("p","","Download a review-first checklist with source links, platform-specific commands where valid, and a reusable task prompt. Nothing is installed automatically."));
  const controls=el("div","plan-control-row");
  const label=el("label","plan-os","Platform");
  const select=el("select");select.id="plan-platform";
  for(const [v,name] of [["powershell","Windows PowerShell"],["bash","macOS / Linux"]]){const option=el("option","",name);option.value=v;select.append(option);}
  select.value=platform;select.addEventListener("change",()=>{platform=select.value;update();});label.append(select);controls.append(label);
  const buttons=el("div","plan-buttons");
  const downloadButton=button("download-plan","Download setup plan",true);
  const copyPlan=button("copy-plan","Copy plan");
  const saveKit=button("save-kit","Save selected skills");
  downloadButton.addEventListener("click",download);
  copyPlan.addEventListener("click",()=>copy(buildToolkitPlan(current,selected(),platform),"Setup plan copied.",copyPlan));
  saveKit.addEventListener("click",save);
  buttons.append(downloadButton,copyPlan,saveKit);controls.append(buttons);panel.append(controls);
  const feedback=el("div","plan-status");feedback.id="plan-status";feedback.setAttribute("role","status");panel.append(feedback);
  panel.append(link("View saved items in the explorer →","./?saved=1","step-link"));
  const prompt=el("div","prompt-box"),promptTop=el("div","command-top");
  promptTop.append(el("strong","","Example task prompt"));
  const cp=button("copy-prompt","Copy prompt");cp.className="copy-button";cp.addEventListener("click",()=>copy(buildPrompt(current,selected()),"Task prompt copied.",cp));promptTop.append(cp);
  const promptText=el("p");promptText.id="prompt-text";prompt.append(promptTop,promptText);panel.append(prompt);
  const preview=el("details","plan-preview");preview.id="plan-preview";
  const pre=el("pre");pre.id="plan-preview-text";
  preview.append(el("summary","","Preview complete installation plan"),pre);panel.append(preview);
  main.append(header,heading,steps,panel);update();
}
async function loadJson(path){const response=await fetch(path);if(!response.ok)throw Error(path+": "+response.status);return response.json();}
async function loadCsv(path){const response=await fetch(path);if(!response.ok)throw Error(path+": "+response.status);return parseCsv(await response.text());}
async function start(){
  const [manifest,data]=await Promise.all([loadJson("catalog/manifest.json"),loadJson("catalog/toolkits.json")]);
  if(manifest.schema_version!==1||!Array.isArray(manifest.skill_files)||!manifest.skill_files.every(path=>/^catalog\/skills-\d+\.csv$/.test(path)))throw Error("Invalid manifest");
  const rows=(await Promise.all(manifest.skill_files.map(loadCsv))).flat();
  toolkits=resolveToolkits(data,rows);
  $("workflow-count").textContent=number(toolkits.length);
  $("checked-count").textContent=number(new Set(toolkits.flatMap(kit=>kit.steps.map(step=>step.id))).size);
  const dropdown=$("goal-picker"),list=$("goal-list");dropdown.replaceChildren();
  const byCategory=new Map();
  for(const kit of toolkits){if(!byCategory.has(kit.category))byCategory.set(kit.category,[]);byCategory.get(kit.category).push(kit);}
  for(const [category,kits] of byCategory){
    const group=el("optgroup");group.label=category;list.append(el("p","goal-section",category));
    for(const kit of kits){const option=el("option","",kit.title);option.value=kit.id;group.append(option);const b=el("button","goal",kit.title);b.type="button";b.dataset.goal=kit.id;b.setAttribute("aria-pressed","false");b.addEventListener("click",()=>choose(kit));list.append(b);}
    dropdown.append(group);
  }
  dropdown.disabled=false;dropdown.addEventListener("change",()=>choose(toolkits.find(kit=>kit.id===dropdown.value)||toolkits[0]));
  const goal=new URLSearchParams(location.search).get("goal");
  choose(toolkits.find(kit=>kit.id===goal)||toolkits[0]);
}
start().catch(err=>{$("builder-loading").textContent="Toolkit data could not be loaded. Browse the repository's starter-bundle guide or serve the project through an HTTP server.";console.error(err);});
