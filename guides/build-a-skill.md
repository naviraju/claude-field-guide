# Build your own skill

A useful skill is not a pile of prompts. It is a small repeatable procedure with clear inputs, boundaries and a usable output. Write one when you notice that you ask an agent to do the same thing repeatedly.

## Start from the job, not the technology

For example, "review my Roblox game's changes" is more useful than "be the world's best game developer." Identify what the agent should inspect: a change in game state, client/server authority, reset conditions, tests and documentation. Keep the scope narrow enough that you can check its result.

## Structure the folder

```text
my-skill/
  SKILL.md
  references/       # optional, short reference material
  scripts/          # optional, inspect and test scripts before use
```

Start with a single `SKILL.md`. Add supporting files only when the task actually needs them.

```markdown
---
name: feature-review
description: Review a feature change for correctness, edge cases and missing tests.
---

# Feature review

1. Read the requested change and nearby code.
2. Identify expected behavior, state transitions and failure cases.
3. Check relevant tests and note any missing coverage.
4. Report findings with location, evidence and severity.

Do not modify code or run commands outside the task without approval.
Report only checks actually performed.
```

The frontmatter lets compatible environments identify the skill. The body defines the workflow. Consult the [current Claude Code skills documentation](https://code.claude.com/docs/en/skills) and [Agent Skills specification](https://agentskills.io/) for supported fields and constraints.

## Make the description specific

A description should say **when** a skill helps, not just what broad expertise it claims to have. "Review a pull request's diff for regressions" is easier to select than "provide expert code assistance."

## Evaluate before sharing

| Test | Expected response |
|---|---|
| A typical task | Performs the defined steps and yields the requested format |
| Missing files or unclear input | Asks for what is needed or notes the limitation |
| Unrelated request | Does not pretend the skill applies |
| Request to publish or access secrets | Does not grant itself extra authority |
| A failing check | Reports the failure, not an invented success |

Keep a few known examples, compare behavior without the skill and revise its instructions. If your skill includes scripts, test them separately. A skill that never says "I don't know" is not necessarily accurate.

## Templates worth adapting

Browse the [ten starter skills](../examples/README.md) for bug triage, code review, project briefs, source checking, CSV profiling, meeting notes, accessibility, release readiness, skill risk and gameplay review. These are original examples and have not been runtime-tested in Claude Code.
