# Recommended starter bundles

**[Open the interactive toolkit builder](https://naviraju.github.io/claude-field-guide/toolkits.html)** to select individual skills, see their exact source files and generate a review-first setup checklist. The toolkits are suggestions, not tested installations.

You rarely need every skill in a collection. Start with two or three relevant techniques, read the upstream instructions, and keep only the ones you actually use. These are workflow suggestions grounded in the shortlist, not validated installations or a ranking.

## Software development

| Stage | Skill source | Why |
|---|---|---|
| Investigate | [systematic-debugging](https://github.com/obra/superpowers) | Establish a reproduction and isolate the cause |
| Implement | [test-driven-development](https://github.com/obra/superpowers) | Keep the change tied to a verified behavior |
| Verify | [verification-before-completion](https://github.com/obra/superpowers) | Check work before calling it complete |
| Review | [review-diff](../examples/skills/review-diff/SKILL.md) | Report concrete regressions and missing tests |

Use the [shortlist](skill-picks.md) for direct skill-file links. Select language-specific skills only when they fit your codebase.

## Design and frontend

| Stage | Skill source | Why |
|---|---|---|
| Design a page | [frontend-design](https://github.com/anthropics/skills) | Think through design and implementation together |
| Check interactions | [web-design-guidelines](https://github.com/vercel-labs/agent-skills) | Review the implementation against practical UI guidance |
| Accessibility | [accessibility-pass](../examples/skills/accessibility-pass/SKILL.md) | Inspect navigation, labels and feedback |
| Browser testing | [webapp-testing](https://github.com/anthropics/skills) | Exercise the actual user flow |

Do not substitute generated screenshots or speculative descriptions for real browser testing.

## Research and data

| Stage | Skill source | Why |
|---|---|---|
| Literature map | [literature-review](https://github.com/K-Dense-AI/scientific-agent-skills) | Plan and organize the review |
| Evidence | [source-check](../examples/skills/source-check/SKILL.md) | Confirm claims and citations |
| Data quality | [csv-profile](../examples/skills/csv-profile/SKILL.md) | Look for missing and malformed data |
| Visualization | [matplotlib](https://github.com/K-Dense-AI/scientific-agent-skills) | Construct charts with explicit units and labels |

Work from authorized sources and handle participant information according to the relevant privacy rules.

## Game development

| Stage | Skill source | Why |
|---|---|---|
| Define the feature | [project-brief](../examples/skills/project-brief/SKILL.md) | Establish player goal, mechanics and acceptance checks |
| Implement | [game-developer](https://github.com/Jeffallan/claude-skills) | Work through game-development concerns |
| Inspect | [gameplay-review](../examples/skills/gameplay-review/SKILL.md) | Review transitions and multiplayer authority |
| Diagnose | [bug-triage](../examples/skills/bug-triage/SKILL.md) | Reproduce and narrow engine or logic bugs |

Use the actual engine's testing workflow. For a multiplayer project, check server authority and permissions. A code review alone cannot confirm gameplay or rendering.

## Product and marketing

| Stage | Skill source | Why |
|---|---|---|
| Discover | [discovery-interview-prep](https://github.com/deanpeters/Product-Manager-Skills) | Clarify the problem with users |
| Plan | [prd-development](https://github.com/deanpeters/Product-Manager-Skills) | Define requirements and expected outcomes |
| Launch | [launch](https://github.com/coreyhaines31/marketingskills) | Plan launch activities |
| Measure | [analytics](https://github.com/coreyhaines31/marketingskills) | Examine the relevant metrics |

Verify marketing claims and obtain approvals before publishing.

## Keep the bundle small

Inspect each source and its license. Do not enable every skill in a plugin or collection just because the repository offers it. If a simpler prompt or project instruction gets the job done, use that instead. See [how to evaluate skills](evaluate-skills.md).
