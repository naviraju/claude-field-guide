# Workflow recipes

A collection of reusable workflows, not promises about what a skill can accomplish. Choose one tool for each stage, check outputs, and use the project's own commands instead of assuming a template knows them.

## Fix a bug in an existing repository

1. Reproduce the issue and record expected versus actual behavior.
2. Use a debugging approach (for example, [systematic-debugging](https://github.com/obra/superpowers)) to narrow the cause.
3. Make the smallest relevant change.
4. Add or update a regression test and run the applicable checks.
5. Review the diff before committing. Do not report tests you did not actually run.

## Build a website

Write a brief: audience, primary action, required screens and target viewport sizes. Use a frontend-design or UI/UX skill from the [design catalog](../catalog/skills/design-and-frontend.md), then implement the essential flow. Check layout and accessibility (keyboard navigation, labels, contrast, responsive sizing). Use actual browser tests where available and inspect the result.

## Build a game or mobile app

Define a small playable or usable vertical slice before adding content. Describe input, state, progression and failure cases. Pick a [game development](../catalog/skills/game-development.md) or [mobile development](../catalog/skills/mobile-development.md) skill appropriate to your engine and language. Test edge cases in the real engine or emulator rather than claiming success from source alone.

## Work on a research project

Write the research question and inclusion criteria first. Use [research skills](../catalog/skills/research.md) to organize the process: search strategy, screening, extraction, citation management. Keep a log of what was read. Verify claims and references against the originals; do not treat generated citations as evidence. Handle participant data under your actual ethics and privacy requirements.

## Analyze a spreadsheet

Work from a copy of the supplied data. Record variable definitions and units, inspect missing and invalid values, check duplicate rows and calculate transparent summaries. Choose [data skills](../catalog/skills/data-and-analytics.md) only after understanding the task. Confirm that formulas and chart axes match the intended variables. Do not disclose private records to outside services.

## Plan and launch a product

Start from the problem, user segment and success measure. Use the product shortlist for PRDs, interview planning and roadmaps. Before launch, use the marketing shortlist for positioning, launch checklist and measured experiments. Check claims, analytics definitions and relevant approvals with the people responsible.

## Manage documents and meetings

Use the [document skills](../catalog/skills/documents.md) for their actual supported formats. Make an outline, preserve source data, verify the final file visually and check accessibility. For meetings, separate decisions from proposals and mark unconfirmed owners rather than inventing them.

## Automate a recurring task

Describe the trigger, inputs, allowed actions and expected output. Start with a manual procedure; then add a skill or scoped connector. Test on sample data. For external writes, deployments or financial operations, retain an explicit approval step and a path to undo errors.

The [starter skills](../examples/README.md) provide narrow templates for several of these scenarios.
