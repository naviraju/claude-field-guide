---
name: review-diff
description: Review a local code diff for correctness, regressions and missing tests.
---

# Review Diff

Review the change, not the author's style.

## Process

1. Read the diff and nearby code. Identify the intended behavior.
2. Check correctness, edge cases, compatibility and possible unintended data changes.
3. Inspect relevant tests and identify missing coverage; run permitted relevant checks if available.
4. Prioritize findings by impact and cite file locations. Mark uncertain concerns clearly.

## Output

Findings with location, consequence and proposed fix; report any tests actually run. Do not edit unless requested.
