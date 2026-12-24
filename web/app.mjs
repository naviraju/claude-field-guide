import { parseCsv, categoriesFor, categoryCounts, isReviewed, evidenceLabel, safeSourceUrl, filterRecords } from "./catalog.mjs";

const $ = id => document.getElementById(id);
const count = n => n.toLocaleString("en-US");
const pageSize = 18;
const catalog = { skills: [], repos: [] };
const params = new URLSearchParams(location.search);
const state = {
  mode: params.get("mode") === "repos" ? "repos" : "skills",
  query: params.get("q") || "",
  category: params.get("category") || "",
  reviewed: params.get("reviewed") === "1",
  sort: ["name", "repo", "relevance"].includes(params.get("sort")) ? params.get("sort") : "relevance",
  page: 1
};
let ready = false;
let error = false;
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
  if (state.sort !== "relevance") query.set("sort", state.sort);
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

function renderResult(row) {
  const type = state.mode;
  const checked = isReviewed(row, type);
  const url = safeSourceUrl(row, type);
  const result = el("article", "result");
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
  result.append(details);
  if (url) result.append(link("Source ↗", url, "open"));
  return result;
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
  if (!ready) return;
  renderCategories();
  const matches = filterRecords(catalog[state.mode], state);
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  state.page = Math.min(Math.max(1, state.page), pages);
  const noun = state.mode === "skills" ? "skills" : "repositories";
  $("result-count").textContent = count(matches.length) + " " + noun + " found";
  $("filter-label").textContent = state.category || "All categories";
  const results = $("results");
  results.replaceChildren();
  if (matches.length === 0) {
    const empty = el("div", "empty");
    empty.append(el("strong", "", "No matches. "), "Try a shorter query, another purpose, or turn off the evidence filter.");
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
  state.mode = mode; state.category = ""; state.page = 1;
  redraw();
}

$("search").value = state.query;
$("search").addEventListener("input", event => { state.query = event.target.value; state.page = 1; redraw(); });
$("mode-skills").addEventListener("click", () => setMode("skills"));
$("mode-repos").addEventListener("click", () => setMode("repos"));
$("reviewed").addEventListener("change", event => { state.reviewed = event.target.checked; state.page = 1; redraw(); });
$("sort").addEventListener("change", event => { state.sort = event.target.value; state.page = 1; redraw(); });
$("clear").addEventListener("click", () => {
  state.query = ""; state.category = ""; state.reviewed = false; state.sort = "relevance"; state.page = 1;
  $("search").value = ""; redraw();
});
$("previous").addEventListener("click", () => { state.page--; redraw(); $("result-count").scrollIntoView({block:"start"}); });
$("next").addEventListener("click", () => { state.page++; redraw(); $("result-count").scrollIntoView({block:"start"}); });
redraw();

Promise.all([
  Promise.all(Array.from({length: 10}, (_, i) => loadCsv("catalog/skills-" + String(i + 1).padStart(2, "0") + ".csv"))),
  loadCsv("catalog/repositories.csv")
]).then(([parts, repos]) => {
  catalog.skills = parts.flat();
  catalog.repos = repos;
  $("skill-count").textContent = count(catalog.skills.length);
  $("repo-count").textContent = count(catalog.repos.length);
  $("reviewed-count").textContent = count(catalog.skills.filter(row => isReviewed(row, "skills")).length);
  $("category-count").textContent = count(categoryCounts(catalog.skills, "skills").length);
  if (state.category && !categoryCounts(catalog[state.mode], state.mode).some(([category]) => category === state.category)) state.category = "";
  ready = true;
  redraw();
}).catch(reason => {
  error = true;
  $("result-count").textContent = "Catalog could not be loaded";
  $("categories").replaceChildren(el("p", "", "Catalog unavailable."));
  const box = $("load-error");
  box.hidden = false;
  box.append(el("strong", "", "Unable to read catalog data. "), "If you opened index.html directly, serve this repository with python -m http.server 8000, then open the local server. You can also ", link("browse the source catalog", "https://github.com/naviraju/claude-field-guide/tree/main/catalog"), ".");
  console.error(reason);
});
