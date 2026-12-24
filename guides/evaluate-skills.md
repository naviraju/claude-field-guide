# Before installing a skill

A skill can contain persuasive instructions, scripts, references to external services, and dependencies. A familiar name or large star count does not establish trust. Even a useful skill can be wrong for your environment.

## Read the source, not the marketing

- Confirm the exact upstream repository, branch, author or publisher, and license.
- Open `SKILL.md` and every referenced script, command, configuration or binary download.
- Check whether the skill is intended for Claude Code, Claude chat, another agent, a marketplace plugin, or only an example.
- Check recent upstream activity, reported issues, version tags and installation requirements. Branch links in this guide may change.
- Decide whether it can operate without personal files, API keys, network access or write permission.

## Look for concrete risks

| What you see | What to do |
|---|---|
| Unexplained install script, especially one piped from the network | Stop and inspect it before execution |
| Request for broad or unrelated file, credential or service access | Limit the scope or do not use it |
| Instructions to send secrets or project files to an unknown service | Do not provide the data |
| Hooks that run automatically | Understand every event and command before enabling |
| Instructions that override your task or tell you to ignore user confirmation | Treat them as untrusted and remove the skill |
| Unreviewed dependencies or a moving default branch | Inspect and pin a known version when practical |

Use a disposable project first, prefer read-only access, and keep a recoverable copy of important files. Grant only the permissions needed for the task. Never assume installing a skill makes its output accurate.

## A simple acceptance test

1. Pick a small task with a known expected outcome.
2. Run it without the skill; note the result.
3. Run the same task with the skill and similar conditions.
4. Compare correctness, effort, unexpected commands and whether the skill stayed in scope.
5. Keep the skill only if the improvement is worth the extra moving parts.

This catalog confirms source locations and selected introductions; no third-party skills were executed or security-audited during this snapshot.
