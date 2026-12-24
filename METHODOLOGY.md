# Research methodology

Snapshot: **24 December 2026**. This project used AI-assisted research and source organization, public GitHub metadata, selected README excerpts, repository trees and selected skill-file headers. It did not run third-party skills, audit complete source code, verify all licenses, or exhaustively crawl the internet.

## Coverage and evidence

| Stage | Result | Meaning |
|---|---:|---|
| Repository search | 20 searches, up to 100 results each | 2,000 raw search records; 1,623 distinct repository metadata records |
| Supplemental leads | 2 | Added to the index to account for successfully fetched README introductions outside the primary result set |
| README introduction retrieval | 1,034 successes, 19 unavailable | Opening portions, generally up to 55 lines; selected repositories up to 100 lines |
| Selected collection inspection | 48 repositories | README opening and a recursive tree where possible; 47 trees available |
| Raw skill path matches | 5,427 | Raw `SKILL.md` matches across all inspected trees |
| Discovery catalog | 3,860 | Distinct repository + file path combinations, across 34 sources, after filtering |
| Shortlist | 95 | Skill file path and the start of the source file inspected (up to 25 lines) |

GitHub search used Claude/Claude Code, skills, plugins, agents, hooks, MCP, SDK, workflows, monitoring, interfaces, testing, coding, learning, research, design, productivity, DevOps and security concepts. Searches favored public, non-archived, non-fork repositories with at least one star. GitHub search ordering and limits mean the results are neither a random sample nor a definitive inventory. Related projects can be relevant without mentioning Claude explicitly.

## Labels

- `metadata-only`: a search lead, with no confirmed README read.
- `readme-intro`: opening portion of the README retrieved.
- `readme-and-tree`: opening portion plus a successfully listed recursive source tree.
- `readme-unavailable`: retrieval unsuccessful at the time of collection.
- `path-confirmed`: an exact skill file path was found in an inspected source tree.
- `skill-intro-confirmed`: path found and source-file introduction inspected.

The repository CSV includes query categories, signals detected in fetched README content (signals are approximate), search query counts and the strongest recorded evidence. A zero query count denotes a supplemental discovery. A suspicious signal is a coarse discovery filter, not an accusation or security determination. Missing signals do not prove a repository lacks a feature.

## Scope and filtering

Entries were deduplicated by source repository and path; some duplicate names, repeated skill implementations, fixture-like paths, translations and overtly dangerous-name matches were excluded during cleanup. Remaining names can still overlap between repositories, contain internal skills, or target another agent. Categories are derived from names and collection themes, and a skill may fit more than one purpose. A few entries will be misclassified. The shortlist is not a popularity ranking; it prioritizes purpose diversity and inspectable upstream sources.

Branch links point to the observed default branch, not pinned commit snapshots. Upstream changes can invalidate links. The introductory reads are not full source reviews; tool use, compatibility, licensing, safety and output quality remain untested. No private repositories are included in the external-source index.

## Reuse and corrections

This project links to upstream material and uses brief original descriptions. It does not mirror third-party skill text. The repository's MIT license applies to its original files, not to the linked sources. Check the upstream license before copying or redistributing any skill. See [Contributing](CONTRIBUTING.md) for reporting errors and updating the catalog.
