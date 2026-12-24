#!/usr/bin/env python3
"""Build or check the source directory and data manifest from canonical CSV records."""
import argparse
from collections import Counter, defaultdict
import csv
import json
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "catalog"


def read_records(path):
    with path.open(encoding="utf-8", newline="") as handle:
        yield from csv.DictReader(handle)


def generate():
    files = sorted(CATALOG.glob("skills-*.csv"))
    if not files:
        raise ValueError("No skill CSV shards")
    skills = [row for path in files for row in read_records(path)]
    repos = list(read_records(CATALOG / "repositories.csv"))
    categories = Counter(row["category"] for row in skills)
    buckets = defaultdict(list)
    for row in skills:
        buckets[row["repository"]].append(row)
    sources = []
    for name in sorted(buckets, key=str.casefold):
        rows = buckets[name]
        purpose_counts = Counter(row["category"] for row in rows)
        primary = sorted(purpose_counts, key=lambda key: (-purpose_counts[key], key.casefold()))[:3]
        sources.append({"repository": name, "skills": len(rows),
                        "checked": sum(r["evidence"] == "skill-intro-confirmed" for r in rows),
                        "primary_categories": primary})
    manifest = {
        "schema_version": 1,
        "skill_files": [path.relative_to(ROOT).as_posix() for path in files],
        "repository_file": "catalog/repositories.csv",
        "counts": {"skills": len(skills), "repositories": len(repos),
                   "checked_headers": sum(r["evidence"] == "skill-intro-confirmed" for r in skills),
                   "categories": len(categories), "sources": len(sources)},
        "categories": {name: categories[name] for name in sorted(categories, key=str.casefold)},
        "sources": sources,
    }
    lines = [
        "# Browse by source repository", "",
        "Generated from the skill CSV files using `python scripts/build_catalog.py --write`. Counts describe catalog entries from each source, not the complete collection or a ranking. A checked header does not mean a skill was installed or audited.", "",
        "[Open the interactive explorer](https://naviraju.github.io/claude-field-guide/) · [Purpose catalog](README.md) · [Installation playbook](../guides/installation-playbook.md)", "",
        "| Source repository | Catalog entries | Checked headers | Common purposes | Explorer |",
        "|---|---:|---:|---|---|",
    ]
    for row in sources:
        name = row["repository"]
        purposes = ", ".join(row["primary_categories"])
        url = "https://naviraju.github.io/claude-field-guide/?publisher=" + quote(name, safe="")
        lines.append(f"| [{name}](https://github.com/{name}) | {row['skills']} | {row['checked']} | {purposes} | [Filter source]({url}) |")
    lines += ["", "Individual skill paths are available in the [catalog CSV files](README.md#data-files). Use the source repository's own instructions, licensing and version information before copying a skill.", ""]
    return {
        CATALOG / "manifest.json": json.dumps(manifest, indent=2, ensure_ascii=False) + "\n",
        CATALOG / "sources.md": "\n".join(lines),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Update generated files; default is check-only")
    args = parser.parse_args()
    outputs = generate()
    for path, expected in outputs.items():
        if args.write:
            path.write_text(expected, encoding="utf-8", newline="\n")
            print("Wrote", path.relative_to(ROOT))
        elif not path.exists() or path.read_text(encoding="utf-8") != expected:
            raise SystemExit(f"Stale generated file: {path.relative_to(ROOT)}; run python scripts/build_catalog.py --write")
    if not args.write:
        print("Catalog manifest and source directory match the CSV records.")


if __name__ == "__main__":
    main()
