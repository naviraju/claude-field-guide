---
name: bug-triage
description: Diagnose a reported software bug and organize evidence before changing code.
---

# Bug Triage

A bug report is not a diagnosis.

## Process

1. Record expected behavior, observed behavior, environment and reproduction steps; ask about missing essentials.
2. Find the smallest relevant code path and related tests. Separate observed evidence from hypotheses.
3. Propose the smallest experiment that distinguishes likely causes. Run only safe checks permitted by the user.
4. Report the likely cause, confidence, next action and unverified assumptions.

## Output

A concise reproduction, evidence table and recommended next step. Do not patch or deploy unless requested.
