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
