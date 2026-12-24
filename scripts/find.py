#!/usr/bin/env python3
"""Search the local Claude Field Guide catalog. No network requests."""
import argparse
import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "catalog"


def read_rows(repositories=False):
    files = [CATALOG / "repositories.csv"] if repositories else sorted(CATALOG.glob("skills-*.csv"))
    for file in files:
        with file.open(encoding="utf-8", newline="") as handle:
            yield from csv.DictReader(handle)


def search(rows, query="", category="", repo="", reviewed=False, repositories=False):
    terms = query.casefold().split()
    for row in rows:
        if category.casefold() not in row.get("category", row.get("search_categories", "")).casefold():
            continue
        if repo.casefold() not in row["repository"].casefold():
            continue
        if reviewed:
            accepted = {"readme-intro", "readme-and-tree"} if repositories else {"skill-intro-confirmed"}
            if row["evidence"] not in accepted:
                continue
        haystack = " ".join(row.values()).casefold()
        if all(term in haystack for term in terms):
            yield row


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("query", nargs="?", default="", help="Words to search, case-insensitive")
    parser.add_argument("--category", default="", help="Filter by purpose or search category")
    parser.add_argument("--repo", default="", help="Filter by owner or repository")
    parser.add_argument("--reviewed", action="store_true", help="Only checked skill headers or read README introductions")
    parser.add_argument("--repositories", action="store_true", help="Search repositories instead of skill files")
    parser.add_argument("--limit", type=int, default=25, help="Maximum rows to print")
    args = parser.parse_args()
    if args.limit < 1:
        parser.error("--limit must be positive")
    rows = list(search(read_rows(args.repositories), args.query, args.category,
                       args.repo, args.reviewed, args.repositories))
    print(f"{len(rows)} matches (showing {min(len(rows), args.limit)}):")
    for row in rows[:args.limit]:
        label = row["repository"] if args.repositories else f'{row["name"]} | {row["category"]} | {row["repository"]}'
        print(f'- {label} [{row["evidence"]}]')
        print(f'  {row["url"]}')
        if row.get("note"):
            print(f'  {row["note"]}')


if __name__ == "__main__":
    main()
