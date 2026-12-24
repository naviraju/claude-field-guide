# The Claude ecosystem map

Claude is both a product family and a set of developer tools. Most confusion comes from treating every feature as an agent or a plugin. Choose the surface that matches the job first.

## The everyday surfaces

| Surface | Good fit | Where to begin |
|---|---|---|
| Claude chat | Questions, drafting, brainstorming, analyzing provided documents | [claude.ai](https://claude.ai/) |
| Projects | Organizing ongoing conversations and project knowledge | [Claude Help Center](https://support.claude.com/) |
| Artifacts | Working with interactive or editable outputs alongside a conversation | [Claude Help Center](https://support.claude.com/) |
| Claude Code | Inspecting, editing and testing a codebase from an agentic coding environment | [Claude Code docs](https://code.claude.com/docs/en/overview) |
| Cowork | Multi-step knowledge-work tasks in supported environments | [Cowork](https://claude.com/product/cowork) |
| Claude API | Integrating Claude into an application you build | [Developer platform](https://platform.claude.com/docs/en/home) |
| Agent SDK | Building applications with an agent loop and tool-use capability | [Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview) |

Model names, context windows, prices and account features change often. Check the provider's current documentation rather than relying on screenshots or old benchmarks.

## The extensions, explained without jargon

| Extension | What it does | Example |
|---|---|---|
| Prompt | Instructions for a specific conversation or task | Explain a failing test |
| `CLAUDE.md` | Repository or project instructions Claude Code should consult | Test commands and conventions |
| Skill | Reusable instructions in a folder with `SKILL.md`, optionally with supporting files | Review a code change consistently |
| Subagent | A focused delegated worker with its own task context and configuration | Inspect tests without crowding the main conversation |
| Hook | A rule or action triggered at a supported event | Validate formatting after an edit |
| MCP server | Connects tools or external data using Model Context Protocol | Read issues from an authorized service |
| Plugin | A bundle of capabilities, potentially containing skills, agents or hooks | A collection of code-review workflows |
| Marketplace | A distribution mechanism for plugins | Find a plugin collection |
| Agent SDK | Building programmable agents and integrating their capabilities into your code | Run a scoped documentation assistant in an app |

These are complementary tools, not interchangeable terms. A skill can describe a workflow without needing external access. An MCP server can expose capabilities but still needs instructions and appropriate permissions. Hooks may execute automatically; treat them much more carefully than ordinary text prompts.

[Official feature overview](https://code.claude.com/docs/en/features-overview) · [Skills explained](https://claude.com/resources/articles/skills-explained) · [Hooks docs](https://code.claude.com/docs/en/hooks)

## A small practical example

Imagine maintaining a web application:

1. Put project facts, test commands and conventions in the repository's `CLAUDE.md`.
2. Add a narrow skill for code review or debugging.
3. For a larger change, use focused tasks or subagents where appropriate.
4. Use an MCP connector only if you need external issues or documents, with limited access.
5. Consider a hook to enforce an existing local check after understanding exactly what it will execute.
6. Inspect the diff, run the tests, and approve any external action yourself.

The best setup is often the smallest one that works.

## Finding your next step

- New to all of this? Read [Getting started](getting-started.md).
- Want reusable instructions? Pick one from the [shortlist](skill-picks.md).
- Want to build an integration? Read the [SDK examples](https://github.com/anthropics/anthropic-sdk-python) and [cookbooks](https://github.com/anthropics/claude-cookbooks).
- Need a connector? Explore the [MCP registry](https://registry.modelcontextprotocol.io/) and official server documentation.
