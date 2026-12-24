# Getting started with skills and Claude Code

This is a conservative beginner path. It deliberately starts with one inspectable skill rather than an all-in-one installer. For supported installation methods, prerequisites and account requirements, see the current [Claude Code setup documentation](https://code.claude.com/docs/en/setup).

## 1. Start Claude Code in a project you are allowed to edit

Open a terminal in your project, after installing Claude Code from the official instructions:

```text
claude --version
claude
```

Use a small test repository first. On Windows, follow the setup guide's Windows requirements; on macOS and Linux use the distribution method listed for your platform. Do not paste arbitrary installers obtained from a third-party README. Keep your repository backed up and use normal Git branches.

Try a read-only request:

> Explain what this project does, identify the test command, and tell me which files matter. Do not edit anything yet.

## 2. Give the project a small instruction file

A root-level `CLAUDE.md` can document your project's real conventions. For example:

```markdown
# Project notes

- Use the existing framework and dependencies.
- Run the documented test and lint commands before reporting completion.
- Keep changes focused on the requested task.
- Do not edit credentials, publish releases or deploy without approval.
```

Replace generic guidance with the project's actual test commands and constraints. Avoid putting secrets in instruction files.

## 3. Read a skill before installing

A skill folder normally contains a `SKILL.md` file with YAML frontmatter. A tiny example:

```markdown
---
name: review-diff
description: Review a local code diff for correctness and missing tests.
---

# Review a diff

Read the diff and related tests. Report findings with file references,
explain why they matter, and distinguish confirmed issues from uncertainty.
Do not change the code unless asked.
```

Claude Code documents project skills under `.claude/skills/<name>/SKILL.md` and personal skills under `~/.claude/skills/<name>/SKILL.md`. The latter is your home directory, including on Windows. Other Claude products and compatible agents may use different installation flows.

To try an example without installing anything from a third party, copy the whole [review-diff skill folder](../examples/skills/review-diff/) into your test project's `.claude/skills/`. You can do this through your file manager. Preserve the folder and supporting files. Restart or refresh the environment if the current docs require it.

In Claude Code, a skill can be selected explicitly with its slash-command name where supported (for this example, `/review-diff`); it can also be selected by matching task description, depending on its configuration. Read [Claude Code's skill documentation](https://code.claude.com/docs/en/skills) for the precise current behavior.

## 4. Install a real third-party skill selectively

Pick one from the [shortlist](skill-picks.md). Open its source, read the full instructions and linked scripts, check the repository's license, and follow its documented installation instructions. Prefer a project-scoped installation for early experiments. Do not copy a random repository's entire hooks and agents configuration into your home directory.

If the upstream offers a plugin, use its documented marketplace process instead of guessing the command. Plugins may contain more than skills; inspect all components you enable. See [official plugins](https://github.com/anthropics/claude-plugins-official).

## 5. Test the result

Ask the skill to work on a harmless example with no secrets, no network writes and no production access. Review the response. If it runs a command or proposes a change, check what happens and whether it actually improved the task. Remove it if it adds irrelevant context or surprising behavior.

A good first setup is one debugging skill, one testing or review skill, and one project-specific skill you wrote yourself. Add more only when a real need appears.

[Review checklist](evaluate-skills.md) · [Starter skills](../examples/README.md) · [Workflow recipes](workflows.md)
