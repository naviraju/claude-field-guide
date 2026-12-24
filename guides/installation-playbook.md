# Installation playbook

[Choose a workflow in the toolkit builder](https://naviraju.github.io/claude-field-guide/toolkits.html) for a tailored plan, or [find a skill in the explorer](https://naviraju.github.io/claude-field-guide/) and select **Install guide**. You can see the observed source path, a direct upstream link, and the intended project destination. Do not install everything in a collection.

## First, choose the right route

| Source type | Best next step |
|---|---|
| A standalone, standard `SKILL.md` folder | Inspect it and use a project-scoped skill folder |
| A plugin or marketplace package | Use the publisher's documented plugin setup, inspect included hooks and tools |
| An official Claude surface skill | Check the current product documentation; Claude Code paths may not apply |
| A different agent's skill or nonstandard layout | Check compatibility before adapting |
| A skill with scripts, connectors, or credentials | Review dependencies and keep permissions narrow; test without secrets first |

The catalog is a discovery index. A file path does not establish compatibility, licensing, or safety. Header checks are not full-source audits.

## Claude Code: manual folder method

1. Open the listed `SKILL.md` and its source folder. Read all instructions and supporting scripts, verify the license, and confirm the skill is appropriate for your environment.
2. Download or clone the source to a separate review directory. Do not run its installer or scripts merely because the README tells you to.
3. In the target project, create `.claude/skills/` if it does not exist.
4. Copy the complete relevant skill folder (with supporting files it actually uses) into that location. Do not overwrite an existing folder. A root-level skill may need only selected files, not the whole repository.
5. Open Claude Code in the project. Check the skill's actual frontmatter and the current [skills docs](https://code.claude.com/docs/en/skills) for invocation behavior. Request a small task that clearly matches its description.

The explorer prepares separate **download** and **copy** commands for ordinary valid paths in PowerShell or macOS/Linux. Copy commands only after inspecting the download. When an observed path is nonstandard, it provides manual instructions instead.

## Test before relying on it

Use a small disposable project with a known result. Confirm expected behavior, check the actual commands it proposes, review any file changes, and distinguish tests run from tests merely recommended. Remove or adapt the skill if it unexpectedly requests broad access or fails the task.

## A concrete approach

For debugging, use the [systematic debugging skill source](https://github.com/obra/superpowers/blob/main/skills/systematic-debugging/SKILL.md) as a candidate. Read it in full and check its supporting files. Then use a reproducible test failure in a disposable project. Compare the workflow with your usual debugging approach. Do not confuse an inspected source header with a tested installation.

For a small skill you can read entirely in this repository, try [review-diff](../examples/skills/review-diff/SKILL.md) or [gameplay-review](../examples/skills/gameplay-review/SKILL.md). Their purpose and limits are explicit; the templates have not been runtime-tested in Claude Code.

## Build a lightweight toolkit

Save a few relevant skills in the explorer and export your saved list. This creates a record of source URLs and evidence levels, not an executable installer. Use [starter bundles](starter-bundles.md) to combine narrow tools, [build a skill](build-a-skill.md) to write one of your own, and [review the risk](evaluate-skills.md) before enabling third-party components.
