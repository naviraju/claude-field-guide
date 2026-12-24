---
name: skill-risk-review
description: Inspect a third-party agent skill for risky instructions, dependencies and permissions.
---

# Skill Risk Review

Evaluate text and files without executing the skill.

## Process

1. Identify publisher, source path, license and intended agent environment.
2. Read the skill instructions and referenced scripts/configuration; identify external commands and destinations.
3. List possible writes, data access, secrets or automated actions; note unavailable dependencies.
4. Suggest safer scope or reasons not to install. Distinguish observed facts from inference.

## Output

A risk table and conditional recommendation. Never execute unreviewed code or claim a comprehensive security audit.
