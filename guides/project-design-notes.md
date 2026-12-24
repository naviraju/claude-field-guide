# How this directory is maintained

The design of Claude Field Guide was informed by a December 2026 benchmark of fourteen public repositories. The inspection included available README openings, contribution guidance and repository-tree structure; it was not a full code or operational audit. The patterns below are adapted for this guide, not copied from those projects.

| Project | Useful observed pattern | Our adaptation |
|---|---|---|
| [sindresorhus/awesome](https://github.com/sindresorhus/awesome) | Directory navigation, contribution guide and repository linter | Shortlist first, predictable catalog structure, validation |
| [public-apis/public-apis](https://github.com/public-apis/public-apis) | Large structured list, formatting guidance and validation workflows | Machine-readable directory and checkable CSV schema |
| [awesome-selfhosted/awesome-selfhosted](https://github.com/awesome-selfhosted/awesome-selfhosted) | Browseable software index and verification-related workflow references | Human-readable category pages with evidence labels |
| [awesome-selfhosted/awesome-selfhosted-data](https://github.com/awesome-selfhosted/awesome-selfhosted-data) | Data-oriented repository, contribution rules and validation/maintenance workflows | CSV as the canonical data, generated manifest and source directory |
| [hesreallyhim/awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code) | Resource submission form, structured data and generated README infrastructure | Structured skill suggestion form, generated navigation |
| [VoltAgent/awesome-claude-code-subagents](https://github.com/VoltAgent/awesome-claude-code-subagents) | Category directories and clear contribution/version-update requirements | Purpose-based installation guidance and a focused submission checklist |
| [ComposioHQ/awesome-claude-skills](https://github.com/ComposioHQ/awesome-claude-skills) | Structured skill folders and stated skill requirements | Exact skill paths and clear distinction between a path and tested behavior |
| [anthropics/skills](https://github.com/anthropics/skills) | Official example folders and surface-specific setup information | Direct upstream references and separate installation routes |
| [obra/superpowers](https://github.com/obra/superpowers) | Reusable workflows, feature/bug templates and pull request guidance | Starter workflow bundles and focused issue templates |
| [agentskills/agentskills](https://github.com/agentskills/agentskills) | Specification documentation, governance and different contribution types | Standards links, explicit project scope and contribution categories |
| [vercel-labs/skills](https://github.com/vercel-labs/skills) | Skill discovery and setup command documentation, tests | Searchable interface and exact-path installation cards, without assuming universal CLI compatibility |
| [Jeffallan/claude-skills](https://github.com/Jeffallan/claude-skills) | Quickstart, skill guide, roadmap, issue forms and validation infrastructure | Quickstart, playbook, project roadmap and catalog checks |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Quality bar, duplicate checks and evaluation expectations | Duplicate detection and honest evidence levels |
| [freeCodeCamp/freeCodeCamp](https://github.com/freeCodeCamp/freeCodeCamp) | Learning navigation and separate contribution/security documentation | Clear learning start points, contribution guide and security process |

## Principles

1. Make discovery accessible without requiring an install or a login.
2. A recommendation should help someone make a decision, not inflate the size of a list.
3. Keep upstream references and generated views consistent with the canonical CSV.
4. Make installation steps reviewable and avoid one-click execution of unreviewed code.
5. Do not claim that a source is trustworthy simply because its header was read, its path exists, or its repository is popular.
6. Report the limits of verification and make corrections easy.

The design notes describe our observations at the time of inspection, not endorsements or claims of partnership.
