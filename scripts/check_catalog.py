#!/usr/bin/env python3
"""Validate the local CSV catalog without fetching upstream repositories."""
import csv
import re
from pathlib import Path
from urllib.parse import quote, unquote

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "catalog"
SKILL_FIELDS = {"name", "category", "repository", "branch", "path", "url", "evidence", "source_type", "note"}
REPO_FIELDS = {"repository", "branch", "search_categories", "readme_signals", "evidence", "search_query_count", "url"}
SKILL_EVIDENCE = {"path-confirmed", "skill-intro-confirmed"}
REPO_EVIDENCE = {"metadata-only", "readme-intro", "readme-and-tree", "readme-unavailable"}
REPO_PATTERN = re.compile(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")


def rows(path, fields):
    with path.open(encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        if set(reader.fieldnames or ()) != fields:
            raise ValueError(f"{path.name}: incorrect columns")
        for number, row in enumerate(reader, 2):
            if None in row or None in row.values():
                raise ValueError(f"{path.name}:{number}: malformed CSV")
            yield number, row


def check():
    repos = set()
    for number, row in rows(CATALOG / "repositories.csv", REPO_FIELDS):
        name = row["repository"]
        if not REPO_PATTERN.fullmatch(name) or name.casefold() in repos:
            raise ValueError(f"Repository row {number}: invalid or duplicate identifier")
        if row["evidence"] not in REPO_EVIDENCE or row["url"] != f"https://github.com/{name}":
            raise ValueError(f"Repository row {number}: invalid evidence or URL")
        if not row["branch"] or not row["search_query_count"].isdigit():
            raise ValueError(f"Repository row {number}: missing branch or invalid query count")
        repos.add(name.casefold())
    skills = set()
    reviewed = 0
    files = sorted(CATALOG.glob("skills-*.csv"))
    if not files:
        raise ValueError("Missing skill CSV files")
    for file in files:
        for number, row in rows(file, SKILL_FIELDS):
            identity = (row["repository"].casefold(), row["path"])
            if identity in skills:
                raise ValueError(f"{file.name}:{number}: duplicate skill")
            if row["repository"].casefold() not in repos:
                raise ValueError(f"{file.name}:{number}: source missing from repository index")
            if not all(row[key] for key in ("name", "category", "branch", "path", "source_type")):
                raise ValueError(f"{file.name}:{number}: missing required value")
            if not row["path"].endswith("/SKILL.md") and row["path"] != "SKILL.md":
                raise ValueError(f"{file.name}:{number}: not a skill file")
            expected = "https://github.com/" + row["repository"] + "/blob/" + quote(row["branch"], safe="") + "/" + quote(row["path"], safe="/")
            if unquote(row["url"]) != unquote(expected) or row["evidence"] not in SKILL_EVIDENCE:
                raise ValueError(f"{file.name}:{number}: URL or evidence mismatch")
            reviewed += row["evidence"] == "skill-intro-confirmed"
            skills.add(identity)
    return len(repos), len(skills), reviewed


if __name__ == "__main__":
    try:
        repos, skills, reviewed = check()
    except (OSError, ValueError) as error:
        raise SystemExit(f"Catalog check failed: {error}")
    print(f"Catalog structure OK: {repos} repositories, {skills} skills, {reviewed} checked headers.")
