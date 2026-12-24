// Pure catalog parsing and search helpers; usable by the browser and Node tests.
export function parseCsv(source) {
  const input = source.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [], cell = "", quoted = false;
  const endCell = () => { row.push(cell); cell = ""; };
  const endRow = () => { endCell(); if (row.some(value => value !== "")) rows.push(row); row = []; };
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) {
      if (c === '"' && input[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === ",") endCell();
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && input[i + 1] === "\n") i++;
      endRow();
    } else cell += c;
  }
  if (quoted) throw new Error("Unclosed CSV quote");
  if (cell || row.length) endRow();
  if (!rows.length) return [];
  const header = rows.shift();
  if (new Set(header).size !== header.length) throw new Error("Duplicate CSV headings");
  return rows.map((values, index) => {
    if (values.length !== header.length) throw new Error("Malformed CSV row " + (index + 2));
    return Object.fromEntries(header.map((key, i) => [key, values[i]]));
  });
}

export function categoriesFor(record, mode) {
  return mode === "repos" ? [...new Set((record.search_categories || "").split(";").filter(Boolean))] : [record.category];
}

export function isReviewed(record, mode) {
  return mode === "repos" ? ["readme-intro", "readme-and-tree"].includes(record.evidence) : record.evidence === "skill-intro-confirmed";
}

export function categoryCounts(records, mode) {
  const counts = new Map();
  for (const row of records) for (const category of categoriesFor(row, mode)) {
    if (category) counts.set(category, (counts.get(category) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

export function evidenceLabel(evidence) {
  return ({
    "skill-intro-confirmed": "Header checked",
    "path-confirmed": "Path found",
    "readme-intro": "README intro",
    "readme-and-tree": "README + tree",
    "readme-unavailable": "README unavailable",
    "metadata-only": "Metadata only"
  })[evidence] || "Unknown evidence";
}

export function safeSourceUrl(record, mode) {
  // A malicious CSV value cannot turn the source link into executable JS or an unrelated site.
  const name = record.repository || "";
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(name)) return null;
  const prefix = "https://github.com/" + name;
  if (mode === "repos") return prefix;
  try {
    const url = new URL(record.url);
    if (url.origin !== "https://github.com" || !url.pathname.startsWith("/" + name + "/blob/")) return null;
    return url.href;
  } catch {
    return null;
  }
}

function normalize(s) {
  return String(s || "").toLowerCase().replace(/[-_/]+/g, " ");
}

export function filterRecords(records, state) {
  const mode = state.mode === "repos" ? "repos" : "skills";
  const query = normalize(state.query).trim();
  const terms = query.split(/\s+/).filter(Boolean);
  const name = row => row.name || row.repository;
  const candidates = [];
  for (const row of records) {
    if (state.category && !categoriesFor(row, mode).includes(state.category)) continue;
    if (mode === "skills" && state.publisher && row.repository !== state.publisher) continue;
    if (state.savedOnly && !state.savedIds?.has(recordId(row, mode))) continue;
    if (state.reviewed && !isReviewed(row, mode)) continue;
    const title = normalize(name(row));
    const repository = normalize(row.repository);
    const categories = normalize(categoriesFor(row, mode).join(" "));
    const detail = normalize([row.path, row.note, row.readme_signals].filter(Boolean).join(" "));
    const haystack = title + " " + repository + " " + categories + " " + detail;
    if (!terms.every(term => haystack.includes(term))) continue;
    let score = isReviewed(row, mode) ? 1 : 0;
    if (query && title === query) score += 40;
    else if (query && title.startsWith(query)) score += 20;
    else if (query && title.includes(query)) score += 10;
    score += terms.reduce((sum, term) => sum + (title.includes(term) ? 6 : repository.includes(term) ? 4 : categories.includes(term) ? 3 : 1), 0);
    candidates.push({row, score});
  }
  return candidates.sort((a, b) => {
    const byName = name(a.row).localeCompare(name(b.row)) || a.row.repository.localeCompare(b.row.repository);
    if (state.sort === "name") return byName;
    if (state.sort === "repo") return a.row.repository.localeCompare(b.row.repository) || byName;
    return b.score - a.score || byName;
  }).map(item => item.row);
}

export function recordId(row, mode) {
  return mode === "repos" ? "repo:" + row.repository.toLowerCase() : "skill:" + row.repository.toLowerCase() + "/" + row.path;
}

export function publisherCounts(records) {
  const counts = new Map();
  for (const row of records) counts.set(row.repository, (counts.get(row.repository) || 0) + 1);
  return [...counts.entries()].sort((a,b)=>a[0].localeCompare(b[0]));
}

const posixQuote = value => "'" + value.replace(/'/g, "'\"'\"'") + "'";
const psQuote = value => "'" + value.replace(/'/g, "''") + "'";

export function installationPlan(row) {
  const source = safeSourceUrl(row, "skills");
  if (!source) return null;
  const parts = row.path.split("/");
  if (parts.at(-1) !== "SKILL.md" || parts.some(p=>!p || p==="." || p===".." || p.includes("\\"))) return null;
  const folder = parts.slice(0,-1).join("/");
  const localName = parts.length > 1 ? parts.at(-2) : "";
  const validName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(localName) && localName.length <= 64;
  const folderUrl = "https://github.com/" + row.repository + (folder ? "/tree/" + encodeURIComponent(row.branch) + "/" + folder.split("/").map(encodeURIComponent).join("/") : "");
  const plan = {source,folder,folderUrl,localName,destination:validName?".claude/skills/"+localName:".claude/skills/<chosen-skill-name>",commands:null};
  // Only synthesize commands for simple, valid paths; otherwise provide manual instructions.
  const safeBranch=/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(row.branch) && !row.branch.includes("..");
  const safeParts=parts.every(p=>/^[A-Za-z0-9._-]+$/.test(p));
  if (!safeBranch || !safeParts || !validName) return plan;
  const checkout = row.repository.replace("/","--");
  const url = "https://github.com/" + row.repository + ".git";
  const homePath = 'claude-skill-review/' + checkout;
  const target = ".claude/skills/" + localName;
  const bashClone = 'mkdir -p "$HOME/claude-skill-review"\n' +
    "git clone --depth 1 --single-branch --branch " + posixQuote(row.branch) + " " + posixQuote(url) + ' "$HOME/' + homePath + '"';
  const bashCopy = 'mkdir -p .claude/skills\n' +
    "if [ ! -e " + posixQuote(target) + " ]; then\n" +
    '  cp -R "$HOME/' + homePath + "/" + folder + '" ' + posixQuote(target) + "\n" +
    "else\n  printf 'Destination already exists; inspect it first.\\n'\nfi";
  const windowsHome = "claude-skill-review";
  const psClone = "$reviewRoot = Join-Path $HOME " + psQuote(windowsHome) + "\n" +
    "New-Item -ItemType Directory -Force -Path $reviewRoot | Out-Null\n" +
    "$checkout = Join-Path $reviewRoot " + psQuote(checkout) + "\n" +
    "git clone --depth 1 --single-branch --branch " + psQuote(row.branch) + " " + psQuote(url) + " $checkout";
  const psCopy = "$source = Join-Path $HOME " + psQuote((homePath + "/" + folder).replace(/\//g,"\\")) + "\n" +
    "$destination = " + psQuote(target.replace(/\//g,"\\")) + "\n" +
    "New-Item -ItemType Directory -Force -Path '.claude\\skills' | Out-Null\n" +
    "if (-not (Test-Path -LiteralPath $destination)) {\n" +
    "  Copy-Item -LiteralPath $source -Destination $destination -Recurse\n" +
    "} else { Write-Warning 'Destination already exists; inspect it first.' }";
  plan.commands={bash:{clone:bashClone,copy:bashCopy},powershell:{clone:psClone,copy:psCopy}};
  return plan;
}

export function exportSavedCsv(skills, repos, ids) {
  const escape = value => {
    // Cells are treated as text to reduce spreadsheet formula execution risk.
    const s=String(value??"");
    return '"' + (/^[=+@-]/.test(s)?"'"+s:s).replace(/"/g,'""') + '"';
  };
  const rows = [["kind","name","category","repository","source","evidence"]];
  for (const [records,mode] of [[skills,"skills"],[repos,"repos"]]) {
    for (const row of records) if(ids.has(recordId(row,mode))) {
      rows.push([mode==="skills"?"skill":"repository",row.name||row.repository,categoriesFor(row,mode).join(";"),row.repository,safeSourceUrl(row,mode)||"",row.evidence]);
    }
  }
  return rows.map(row=>row.map(escape).join(",")).join("\n")+"\n";
}
