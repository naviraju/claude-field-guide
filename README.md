# Claude Field Guide

[![Catalog checks](https://github.com/naviraju/claude-field-guide/actions/workflows/catalog-checks.yml/badge.svg)](https://github.com/naviraju/claude-field-guide/actions/workflows/catalog-checks.yml)

**A practical reference for working with Claude — skills, Claude Code, agents, plugins, MCP and real workflows.**

The idea is simple: **find the right tool for the job, understand it, then give it only the access it needs.** You do not need a folder full of 500 skills to get useful work done.

[Explore and install skills](https://naviraju.github.io/claude-field-guide/) · [Browse skills by purpose](https://naviraju.github.io/claude-field-guide/directory.html) · [How to install Claude Code skills](https://naviraju.github.io/claude-field-guide/install.html) · [Build a toolkit](https://naviraju.github.io/claude-field-guide/toolkits.html) · [Custom skill workbench](https://naviraju.github.io/claude-field-guide/workbench.html) · [Browse the full catalog](catalog/README.md) · [Find a reviewed skill](guides/skill-picks.md) · [Learn Claude Code](guides/getting-started.md) · [Build a skill](guides/build-a-skill.md)

## Interactive skill explorer and toolkit builder

**[Open the interactive explorer →](https://naviraju.github.io/claude-field-guide/)**

Search thousands of skill files and repository leads by keyword, purpose, publisher and evidence level. Open an installation guide on any skill for the exact folder and project destination, with separate clone-and-review and copy steps for Windows or macOS/Linux when the path is suitable. Save a personal shortlist locally and export it as CSV.

Not sure which skill to choose? **[Build a toolkit](https://naviraju.github.io/claude-field-guide/toolkits.html)** from 15 practical workflows. Pick the pieces that match your project and export a tailored source-review and installation checklist, along with a reusable task prompt. The selections link to 45 distinct header-checked skill files from the existing shortlist.

Already know the mix you need? Open the **[Skill Workbench](https://naviraju.github.io/claude-field-guide/workbench.html)**, choose up to 12 skills across publishers, import saved skills, rearrange the priority order, spot candidate folder conflicts, and share an exact selection or export a reusable JSON manifest and review-first setup plan. Path-only entries and conflicting targets require manual review instead of generated copy commands. The shared link contains catalog references, not your project notes.

For a simple, no-JavaScript version of the checked-header shortlist, visit the [browsable skill directory](https://naviraju.github.io/claude-field-guide/directory.html). The [installation guide](https://naviraju.github.io/claude-field-guide/install.html) explains project skill folders, review steps, and a minimal starter skill.

The explorer runs entirely in your browser, using the catalog CSVs in this repository. No API key, account, telemetry or third-party install is required.

To run it locally, clone the repository and serve the repository root:

```bash
git clone https://github.com/naviraju/claude-field-guide.git
cd claude-field-guide
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). See [Explorer guide](web/README.md) for keyboard use, filtering and troubleshooting.

## Start here

| If you want to… | Read |
|---|---|
| Understand Claude, Claude Code, Cowork, the API, MCP and skills | [The Claude ecosystem map](guides/claude-map.md) |
| Set up Claude Code and add your first skill | [Getting started](guides/getting-started.md) |
| Find a few useful skills without drowning in choices | [95 shortlisted skills by purpose](guides/skill-picks.md) |
| Browse thousands of upstream skill files | [Full purpose catalog](catalog/README.md) |
| Find repositories, plugin collections, tools and resources | [Collections and ecosystem projects](guides/collections.md) |
| Learn how to combine skills for real work | [Workflow recipes](guides/workflows.md) |
| Check an unfamiliar skill before running it | [Review checklist](guides/evaluate-skills.md) |
| Install or use a skill on your machine | [Installation playbook](guides/installation-playbook.md) |
| Browse by publisher | [Source directory](catalog/sources.md) |
| Design a reusable skill for your own workflow | [Build a skill from scratch](guides/build-a-skill.md) |
| Choose a focused starting toolkit | [Recommended workflow bundles](guides/starter-bundles.md) |

## What is in the catalog?

The December 2026 research snapshot contains:

- **3,860** distinct upstream skill-file entries, across 21 purpose categories and 34 source repositories.
- **95** shortlisted skills whose source-file introductions were inspected.
- **1,625** repository leads, including 1,623 distinct search results and two supplemental leads.
- **1,034** successfully retrieved README introductions, including a closer pass on 48 repositories. A README introduction is not a complete code audit.

The [methodology](METHODOLOGY.md) explains the difference between discovery, a confirmed path and a reviewed header. This is a broad, dated snapshot, not a claim to have indexed every skill on the internet.

## Find skills by what you're doing

| Work | Start with |
|---|---|
| Build or fix an app | [Software engineering](catalog/skills/software-engineering.md), [Testing and QA](catalog/skills/testing-and-qa.md) |
| Design a site | [Design and frontend](catalog/skills/design-and-frontend.md) |
| Build a mobile app or game | [Mobile development](catalog/skills/mobile-development.md), [Game development](catalog/skills/game-development.md) |
| Write reports, make slides or work with spreadsheets | [Documents](catalog/skills/documents.md), [Data and analytics](catalog/skills/data-and-analytics.md) |
| Conduct research | [Research](catalog/skills/research.md), [Learning](catalog/skills/learning.md) |
| Launch or market a product | [Marketing](catalog/skills/marketing.md), [Planning](catalog/skills/planning.md) |
| Ship and maintain infrastructure | [DevOps](catalog/skills/devops.md), [Security and privacy](catalog/skills/security-and-privacy.md) |
| Connect tools and build automations | [MCP and automation](catalog/skills/mcp-and-automation.md), [Skill building](catalog/skills/skill-building.md) |
| Explore AI and API development | [AI and APIs](catalog/skills/ai-and-apis-01.md) |

[See every category →](catalog/README.md)

## Real-world starting bundles

| Start with… | Use it to… |
|---|---|
| [The developer's toolkit](https://naviraju.github.io/claude-field-guide/toolkits.html?goal=fix-bug) | Diagnose bugs, implement changes, verify tests and review diffs |
| [The maker's toolkit](https://naviraju.github.io/claude-field-guide/toolkits.html?goal=build-website) | Design a web interface, build it and check accessibility |
| [The researcher's toolkit](https://naviraju.github.io/claude-field-guide/toolkits.html?goal=research-review) | Organize evidence, review literature and validate data |
| [The game developer's toolkit](https://naviraju.github.io/claude-field-guide/toolkits.html?goal=game-feature) | Plan a playable feature, handle state, and verify behavior in the engine |
| [The product toolkit](https://naviraju.github.io/claude-field-guide/toolkits.html?goal=product-plan) | Clarify a problem, draft a brief and test launch assumptions |

## Try a small skill you can understand

This repository also contains small [starter skills](examples/README.md) written for this guide. Each one has a narrow job, a repeatable process and clear limits. They are examples to inspect, adapt and test, not production-ready automation.

## Search locally

Clone the repository, then run the dependency-free Python search from its root:

```bash
python scripts/find.py debugging
python scripts/find.py --category "Design and frontend" --limit 15
python scripts/find.py --repo anthropics/skills --reviewed
python scripts/find.py --repositories --limit 15 automation
python scripts/check_catalog.py
```

The search reads the local CSV files; it does not download anything or run third-party skill code. For browser-explorer checks, run `node --test web/*.test.mjs` with Node.js 20 or later.

## Official starting points

- [Claude](https://claude.ai/) and [Claude's official learning resources](https://claude.com/resources) — chat, learning, and product information.
- [Claude Code documentation](https://code.claude.com/docs/en/overview) — setup and everyday coding.
- [Skills documentation](https://code.claude.com/docs/en/skills) and [Agent Skills specification](https://agentskills.io/) — reusable instructions.
- [Claude API documentation](https://platform.claude.com/docs/en/home) — the developer platform.
- [Official public skills examples](https://github.com/anthropics/skills) and [official plugin directory](https://github.com/anthropics/claude-plugins-official).

## Contribute

Found a useful skill, a dead link, or a better classification? Please open an issue or pull request. See [CONTRIBUTING.md](CONTRIBUTING.md), the [roadmap](ROADMAP.md), and [project design notes](guides/project-design-notes.md). Run `python scripts/build_catalog.py --write` after changes to the CSVs to regenerate the manifest and source directory. A well-explained correction beats a large unverified list.

This is an independent, AI-assisted research and documentation project, not affiliated with Anthropic. Names and links belong to their respective projects. The [MIT license](LICENSE) covers this guide's original material; upstream material remains under its own terms.
