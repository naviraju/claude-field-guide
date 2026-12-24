import { parseCsv, categoriesFor, categoryCounts, isReviewed, evidenceLabel, safeSourceUrl, filterRecords, recordId, publisherCounts, installationPlan, exportSavedCsv } from "./catalog.mjs";

const $ = id => document.getElementById(id);
const count = n => n.toLocaleString("en-US");
const pageSize = 18;
const catalog = { skills: [], repos: [] };
const storageKey = "claude-field-guide-saved-v1";
const readSaved = () => { try { const value = JSON.parse(localStorage.getItem(storageKey) || "[]"); return new Set(Array.isArray(value) ? value.filter(v=>typeof v==="string") : []); } catch { return new Set(); } };
const openGuides = new Set();
const platform = /Windows/i.test(navigator.userAgent) ? "powershell" : "bash";
const savedIds = readSaved();
const params = new URLSearchParams(location.search);
const initialGuide=params.get("guide")||"";
if(initialGuide.startsWith("skill:"))openGuides.add(initialGuide);
const state = {
  mode: params.get("mode") === "repos" ? "repos" : "skills",
  query: params.get("q") || "",
  category: params.get("category") || "",
  reviewed: params.get("reviewed") === "1",
  publisher: params.get("publisher") || "",
  savedOnly: params.get("saved")==="1", savedIds,
  guide:initialGuide,
  sort: ["name", "repo", "relevance"].includes(params.get("sort")) ? params.get("sort") : "relevance",
  page: 1
};
let ready = false;

const el = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
};
const link = (label, href, className) => {
  const a = el("a", className, label);
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
};

async function loadCsv(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(path + ": HTTP " + response.status);
  return parseCsv(await response.text());
}

function syncUrl() {
  const query = new URLSearchParams();
  if (state.mode !== "skills") query.set("mode", state.mode);
  if (state.query) query.set("q", state.query);
  if (state.category) query.set("category", state.category);
  if (state.reviewed) query.set("reviewed", "1");
  if (state.publisher && state.mode === "skills") query.set("publisher", state.publisher);
  if (state.sort !== "relevance") query.set("sort", state.sort);
  if(state.savedOnly)query.set("saved","1");
  if(state.mode==="skills"&&state.guide&&openGuides.has(state.guide))query.set("guide",state.guide);
  history.replaceState(null, "", location.pathname + (query.size ? "?" + query.toString() : ""));
}

function categoryButton(label, value, n) {
  const b = el("button");
  b.type = "button";
  b.setAttribute("aria-pressed", String(state.category === value));
  b.append(el("span", "", label), el("span", "amount", count(n)));
  b.addEventListener("click", () => { state.category = value; state.page = 1; redraw(); });
  return b;
}

function renderCategories() {
  const list = $("categories");
  const records = catalog[state.mode];
  const counts = categoryCounts(records, state.mode);
  list.replaceChildren(categoryButton(state.mode === "skills" ? "All skills" : "All repositories", "", records.length));
  for (const [category, n] of counts) list.append(categoryButton(category, category, n));
}

function updateSaved() {
  $("saved-count").textContent = count(savedIds.size);
  $("saved-toggle").setAttribute("aria-pressed", String(state.savedOnly));
  $("export-saved").disabled = savedIds.size === 0;
}
function persistSaved() {
  try { localStorage.setItem(storageKey, JSON.stringify([...savedIds])); } catch {/* still usable for the session */}
}
function renderPublisher() {
  const select = $("publisher");
  $("publisher-field").hidden = state.mode !== "skills";
  if (state.mode !== "skills") return;
  if (select.options.length <= 1) {
    for (const [name,n] of publisherCounts(catalog.skills)) {
      const option = el("option", "", name + " (" + count(n) + ")");
      option.value = name; select.append(option);
    }
  }
  select.value = state.publisher;
}
function commandBox(title, command) {
  const box = el("div", "command-box");
  const top = el("div", "command-top");
  const copy = el("button", "copy-button", "Copy");
  copy.type = "button";
  const output = el("pre", "", command);
  const status = el("span","copy-status","");
  status.setAttribute("role","status");
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(command); status.textContent = "Copied"; }
    catch { status.textContent = "Select the command text and copy it manually."; }
  });
  top.append(el("span","",title),copy);
  box.append(top,output,status);
  return box;
}
function renderInstall(row) {
  const panel = el("div","install-panel");
  panel.append(el("h4","","Use this skill"));
  const plan = installationPlan(row);
  if (!plan) {
    panel.append(el("p","","A direct installation path could not be generated for this entry. Read the upstream instructions and use the project's documented installation method."));
    return panel;
  }
  const warning = el("p","warning","Read the entire skill and referenced scripts, check the license, and confirm Claude Code compatibility. These commands copy files; they do not certify or run a skill.");
  panel.append(warning);
  const list=el("ol");
  const first=el("li"); first.append("Open and inspect ",link("SKILL.md",plan.source)," and the ",link("source folder",plan.folderUrl),". Follow any upstream-specific setup instructions.");
  const second=el("li"); second.append("For a standalone Claude Code project skill, copy the folder ",el("code","",plan.folder||"(repository root)")," to ",el("code","",plan.destination),". Preserve needed support files; do not copy the whole repository if the skill is at its root.");
  const third=el("li"); third.append("Open Claude Code in the project and ask it to use the skill on a disposable task. Check its actual frontmatter name; the slash command may differ. Do not grant extra permissions automatically.");
  list.append(first,second,third); panel.append(list);
  if (!plan.commands) {
    panel.append(el("p","","This source uses a root-level, nonstandard, or special-character path. Use the upstream instructions or copy the required files manually after reviewing them."));
  } else {
    const tabs=el("div","install-tabs"); const commands=el("div");
    const osButtons = [["powershell","Windows PowerShell"],["bash","macOS / Linux"]];
    let selection=platform;
    const update=()=>{
      commands.replaceChildren();
      const code=plan.commands[selection];
      commands.append(el("div","step-title","1. Download a review copy (Git required)"),
        commandBox(selection==="powershell"?"PowerShell":"Terminal",code.clone),
        el("p","","Inspect the downloaded source folder before copying. If this review copy already exists, inspect or update it instead of cloning over it."),
        el("div","step-title","2. After review, run in your own project root"),
        commandBox(selection==="powershell"?"PowerShell":"Terminal",code.copy));
      for(const b of tabs.children)b.setAttribute("aria-pressed",String(b.dataset.platform===selection));
    };
    for(const [value,label] of osButtons){const b=el("button","",label);b.type="button";b.dataset.platform=value;b.addEventListener("click",()=>{selection=value;update()});tabs.append(b);}
    panel.append(tabs,commands);update();
  }
  panel.append(el("p","","Version note: these paths refer to the observed branch. For repeatable use, inspect and pin a specific upstream commit or release."));
  return panel;
}

function renderResult(row) {
  const type = state.mode;
  const checked = isReviewed(row, type);
  const url = safeSourceUrl(row, type);
  const result = el("article", "result");
  const resultRow = el("div", "result-row");
  const actions = el("div","result-actions");
  const details = el("div", "result-main");
  const title = el("h3");
  const label = row.name || row.repository;
  title.append(url ? link(label, url) : el("span", "", label));
  details.append(title);
  const meta = el("div", "meta");
  const repoURL = safeSourceUrl(row, "repos");
  if (type === "skills") {
    meta.append(repoURL ? link(row.repository, repoURL) : el("span", "", row.repository));
    const categories = categoriesFor(row, type).join(" · ");
    if (categories) meta.append(" · " + categories);
  } else meta.textContent = categoriesFor(row, type).join(" · ") || "Supplemental discovery";
  details.append(meta);
  if (row.note) details.append(el("p", "", row.note));
  if (type === "repos" && row.readme_signals) details.append(el("p", "", "Signals: " + row.readme_signals.split(";").join(", ")));
  const tags = el("div", "tags");
  tags.append(el("span", "tag" + (checked ? " checked" : row.evidence === "readme-unavailable" ? " unavailable" : ""), evidenceLabel(row.evidence)));
  if (type === "skills" && row.path) {
    const path = el("span", "tag", row.path.split("/").slice(-3).join("/"));
    path.title = row.path;
    tags.append(path);
  }
  details.append(tags);
  const id=recordId(row,type);
  const save=el("button","action-button",savedIds.has(id)?"★ Saved":"☆ Save");
  save.type="button";save.setAttribute("aria-pressed",String(savedIds.has(id)));
  save.addEventListener("click",()=>{
    if(savedIds.has(id))savedIds.delete(id);else savedIds.add(id);
    persistSaved();updateSaved();
    if(state.savedOnly)redraw();else{save.textContent=savedIds.has(id)?"★ Saved":"☆ Save";save.setAttribute("aria-pressed",String(savedIds.has(id)));}
  });
  if(type==="skills"){
    const guide=el("button","action-button primary", openGuides.has(id)?"Close guide":"Install guide");
    guide.type="button";guide.setAttribute("aria-expanded",String(openGuides.has(id)));
    let panel=null;
    const toggle=()=>{if(openGuides.has(id)){panel=renderInstall(row);result.append(panel);}else if(panel){panel.remove();panel=null;} guide.textContent=openGuides.has(id)?"Close guide":"Install guide";guide.setAttribute("aria-expanded",String(openGuides.has(id)));};
    guide.addEventListener("click",()=>{if(openGuides.has(id)){openGuides.delete(id);if(state.guide===id)state.guide="";}else{openGuides.add(id);state.guide=id;}toggle();syncUrl();});
    actions.append(guide,save);if(url)actions.append(link("Source ↗",url,"open"));
    resultRow.append(details,actions);result.append(resultRow);toggle();
  }else{actions.append(save);if(url)actions.append(link("Source ↗",url,"open"));resultRow.append(details,actions);result.append(resultRow);}
  return result;
}


const goalSuggestions=[
  [/roblox|luau|game|gameplay|unreal|unity/i,"game-feature","Build a game feature"],
  [/bug|debug|error|regression|broken|fix/i,"fix-bug","Fix a bug"],
  [/website|frontend|react|ui\/ux|accessibility|web app/i,"build-website","Build a website"],
  [/fastapi|backend|api|endpoint/i,"api-service","Build a backend API"],
  [/excel|spreadsheet|csv|dataset|data analysis|xlsx/i,"data-analysis","Analyze a dataset"],
  [/paper|literature|research|citation|academic|study/i,"research-review","Conduct a literature review"],
  [/word|docx|pdf|powerpoint|slides|presentations/i,"documents-slides","Create documents or presentations"],
  [/marketing|seo|launch|content/i,"marketing-launch","Launch and market a product"],
  [/roadmap|product|prd/i,"product-plan","Plan a product"],
  [/devops|docker|deploy|ci\/cd|github actions/i,"devops-release","Ship software responsibly"],
  [/mcp|connector|integration/i,"mcp-integration","Build an MCP integration"],
  [/mobile|swiftui|android|ios|react native/i,"mobile-app","Build a mobile app"],
  [/review|audit|security/i,"code-review","Review a code change"],
  [/create skill|build skill|skill author/i,"write-skill","Write your own skill"]
];
function renderTaskSuggestion(){
  const box=$("task-suggestion"); if(!box)return;
  box.replaceChildren();
  if(state.mode!=="skills"||!state.query.trim()){box.hidden=true;return;}
  const goal=goalSuggestions.find(([pattern])=>pattern.test(state.query));
  if(!goal){box.hidden=true;return;}
  const a=el("a","","Open toolkit: "+goal[2]+" →");a.href="toolkits.html?goal="+encodeURIComponent(goal[1]);
  box.append("Looking for a workflow? ",a);box.hidden=false;
}

function redraw() {
  $("mode-skills").setAttribute("aria-pressed", String(state.mode === "skills"));
  $("mode-repos").setAttribute("aria-pressed", String(state.mode === "repos"));
  $("category-label").textContent = state.mode === "skills" ? "Purpose" : "Search topic";
  $("reviewed-label").textContent = state.mode === "skills" ? "Checked headers only" : "README inspected";
  $("search").placeholder = state.mode === "skills" ? "Try debugging, design, research…" : "Try plugins, MCP, agent…";
  $("reviewed").checked = state.reviewed;
  $("sort").value = state.sort;
  syncUrl();
  updateSaved();
  if (!ready) return;
  renderCategories();
  renderPublisher();
  renderTaskSuggestion();
  const matches = filterRecords(catalog[state.mode], state);
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  state.page = Math.min(Math.max(1, state.page), pages);
  const noun = state.mode === "skills" ? "skills" : "repositories";
  $("result-count").textContent = count(matches.length) + " " + (matches.length===1?(state.mode==="skills"?"skill":"repository"):noun) + " found";
  $("filter-label").textContent = [state.category || "All categories",state.mode==="skills"&&state.publisher?state.publisher:"",state.savedOnly?"Saved only":""].filter(Boolean).join(" · ");
  const results = $("results");
  results.replaceChildren();
  if (matches.length === 0) {
    const empty = el("div", "empty");
    const a=el("a","","choose a guided toolkit");a.href="toolkits.html";empty.append(el("strong", "", "No matches. "), "Try a shorter query, another purpose, turn off the evidence filter, or ",a,".");
    results.append(empty);
  } else {
    const fragment = document.createDocumentFragment();
    for (const row of matches.slice((state.page - 1) * pageSize, state.page * pageSize)) fragment.append(renderResult(row));
    results.append(fragment);
  }
  $("pagination").hidden = pages <= 1;
  $("page-info").textContent = "Page " + count(state.page) + " of " + count(pages);
  $("previous").disabled = state.page <= 1;
  $("next").disabled = state.page >= pages;
}

function setMode(mode) {
  if (mode === state.mode) return;
  state.mode = mode; state.category = ""; state.publisher = ""; state.guide=""; state.page = 1;
  redraw();
}

$("search").value = state.query;
$("search").addEventListener("input", event => { state.query = event.target.value; state.page = 1; redraw(); });
$("mode-skills").addEventListener("click", () => setMode("skills"));
$("mode-repos").addEventListener("click", () => setMode("repos"));
$("reviewed").addEventListener("change", event => { state.reviewed = event.target.checked; state.page = 1; redraw(); });
$("sort").addEventListener("change", event => { state.sort = event.target.value; state.page = 1; redraw(); });
$("clear").addEventListener("click", () => {
  state.query = ""; state.category = ""; state.publisher=""; state.savedOnly=false; state.reviewed = false; state.guide="";openGuides.clear(); state.sort = "relevance"; state.page = 1;
  $("search").value = ""; redraw();
});
$("publisher").addEventListener("change",event=>{state.publisher=event.target.value;state.page=1;redraw();});
$("saved-toggle").addEventListener("click",()=>{state.savedOnly=!state.savedOnly;state.page=1;redraw();});
$("export-saved").addEventListener("click",()=>{
  if(!ready||!savedIds.size)return;
  const blob=new Blob([exportSavedCsv(catalog.skills,catalog.repos,savedIds)],{type:"text/csv;charset=utf-8"});
  const url=URL.createObjectURL(blob),a=el("a");
  a.href=url;a.download="claude-field-guide-saved.csv";document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$("previous").addEventListener("click", () => { state.page--; redraw(); $("result-count").scrollIntoView({block:"start"}); });
$("next").addEventListener("click", () => { state.page++; redraw(); $("result-count").scrollIntoView({block:"start"}); });
redraw();

fetch("catalog/manifest.json").then(response => {
  if (!response.ok) throw new Error("Catalog manifest unavailable");
  return response.json();
}).then(manifest => {
  if (manifest.schema_version!==1 || !Array.isArray(manifest.skill_files) || !manifest.skill_files.every(path=>/^catalog\/skills-\d+\.csv$/.test(path)) || manifest.repository_file!=="catalog/repositories.csv") throw new Error("Invalid catalog manifest");
  return Promise.all([Promise.all(manifest.skill_files.map(loadCsv)),loadCsv(manifest.repository_file)]);
}).then(([parts, repos]) => {
  catalog.skills = parts.flat();
  catalog.repos = repos;
  $("skill-count").textContent = count(catalog.skills.length);
  $("repo-count").textContent = count(catalog.repos.length);
  $("reviewed-count").textContent = count(catalog.skills.filter(row => isReviewed(row, "skills")).length);
  $("category-count").textContent = count(categoryCounts(catalog.skills, "skills").length);
  if (state.category && !categoryCounts(catalog[state.mode], state.mode).some(([category]) => category === state.category)) state.category = "";
  if(state.publisher && !publisherCounts(catalog.skills).some(([name])=>name===state.publisher)) state.publisher="";
  ready = true;
  redraw();
}).catch(reason => {
  $("result-count").textContent = "Catalog could not be loaded";
  $("categories").replaceChildren(el("p", "", "Catalog unavailable."));
  const box = $("load-error");
  box.hidden = false;
  box.append(el("strong", "", "Unable to read catalog data. "), "If you opened index.html directly, serve this repository with python -m http.server 8000, then open the local server. You can also ", link("browse the source catalog", "https://github.com/naviraju/claude-field-guide/tree/main/catalog"), ".");
  console.error(reason);
});
