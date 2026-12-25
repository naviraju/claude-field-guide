# Interactive explorer

[Open the hosted explorer](https://naviraju.github.io/claude-field-guide/) to explore all catalog records in a browser rather than opening large tables one by one.

## Run locally

From the repository root (with Python 3 installed):

```sh
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). Stop the server with Ctrl+C. Browsers restrict local file fetching, so do not double-click `index.html` if the catalog fails to load.

The explorer is built with standard HTML, CSS and JavaScript modules. It loads the existing catalog files; no duplicated database, server dependencies, credentials, tracking or third-party scripts.

## Toolkit builder

[Choose a task](https://naviraju.github.io/claude-field-guide/toolkits.html) to assemble a focused workflow from checked source references. The default selection excludes optional framework or format-specific skills. Customize your choices, open exact installation guidance, and save or download a review-first Markdown plan with a task prompt. Saved selections remain in this browser; the plan does not execute commands.

## Custom workbench

[Open the workbench](https://naviraju.github.io/claude-field-guide/workbench.html) to select up to 12 exact skill references from the existing catalog. Import your saved skills from the explorer, reorder the stack, check candidate project-folder conflicts, and generate review-first examples for eligible header-checked sources. Path-only, nonstandard and conflicting records retain source guidance but do not receive generated copy commands. Export a JSON manifest to reopen or merge a selection later, or copy a share link. Manifests contain only catalog IDs, not arbitrary commands or project notes; missing references are skipped and reported. The project goal is included only in the Markdown plan, not the shared selection.

## Search

- Choose **Skills** or **Repositories**.
- Enter one or more search terms. Search considers names, source repositories, categories and available notes.
- Choose a purpose or search topic in the sidebar.
- Turn on the evidence filter to see checked skill headers or repositories with README introductions.
- Order by relevance, name or source repository. Use pagination for larger results.
- Choose **Source** to open the upstream source in another tab. Review it before installation.
- Filter skills by exact upstream publisher and choose **Install guide** for the source folder, destination, and safe-to-generate platform-specific clone and copy examples. Commands do not run automatically.
- Save skills or repositories using **Save** and view **My saved items**. Export the local list as CSV. Saved items are stored in this browser only; clearing site data removes them.
- The browser URL reflects the active search and filters, so a search can be shared when serving the same repository.

Evidence labels mean exactly what is described in the [methodology](../METHODOLOGY.md). They do not indicate a security audit or verified compatibility.

## Maintenance and tests

Run `python scripts/check_catalog.py` and `node --test web/*.test.mjs`. The Node tests use the built-in test runner, with no npm installation. Toolkits are defined in `catalog/toolkits.json` using source repository and file path references. Tests resolve every reference against the canonical CSV and verify that it has the checked-header evidence label. After editing CSV data, run `python scripts/build_catalog.py --write` to regenerate the manifest and source directory. The explorer reads the shard list from the manifest. The browser view computes its counts from the data after loading.

The static page can also be served by GitHub Pages from the root of the default branch.

## Published search pages

The public sitemap is [sitemap.xml](https://naviraju.github.io/claude-field-guide/sitemap.xml). The directory is generated from the curated shortlist and catalog manifest: run `node scripts/build_search_directory.mjs --write` after changing either source, then commit the generated `directory.html`. The SEO tests check sitemap coverage, canonical links, titles, and checked-source counts. Use Google Search Console URL-prefix ownership verification for the project URL and submit the sitemap there. The sitemap is a discovery hint, not proof that search engines have indexed the website.
