# Contributing

Thanks for helping keep the guide useful. Corrections, additions for underrepresented tasks, and removal of broken or misleading links are welcome.

## Before opening a pull request

- Read the source you plan to recommend. Link the exact upstream skill file, not just a promotional page.
- Explain the job the skill helps with in one specific sentence. Avoid marketing language and claims you haven't verified.
- State your evidence level: found in a source tree, source introduction checked, or additional hands-on testing (describe the test).
- Check whether the same repository and path already appear in the CSV files.
- Respect upstream licenses and do not mirror third-party skill content.
- Never add unreviewed installers, credential requests or commands that run automatically in the guide.

## Updating the catalog

The CSV files are the searchable source index; the Markdown purpose pages are browseable views. For an addition, keep both consistent and update counts in the catalog and guide as needed. Put a new source in the repository index with its evidence label. If you are not sure of the correct category, explain the uncertainty in the PR.

The issue templates distinguish skill suggestions, catalog corrections, and explorer bugs. Search existing issues before opening a new one. After changing the canonical CSV, run `python scripts/build_catalog.py --write` and review the generated manifest and source directory. Update the relevant browseable Markdown page for changed entries.

Run:

```bash
python scripts/check_catalog.py
python scripts/build_catalog.py
python scripts/find.py --limit 5 debugging
node --test web/catalog.test.mjs
```

The Node test runner also checks the explorer's CSV parser, filtering and source links. These checks validate local index structure, not the safety of third-party code or live links. For a broken link, describe which link you checked and when. A small, well-explained pull request is easier to review than a bulk dump.

Conduct: be respectful, keep discussion focused on the source, and report mistakes without attacking maintainers.
