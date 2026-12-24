# Interactive explorer

[Open the hosted explorer](https://naviraju.github.io/claude-field-guide/) to explore all catalog records in a browser rather than opening large tables one by one.

## Run locally

From the repository root (with Python 3 installed):

```sh
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). Stop the server with Ctrl+C. Browsers restrict local file fetching, so do not double-click `index.html` if the catalog fails to load.

The explorer is built with standard HTML, CSS and JavaScript modules. It loads the existing catalog files; no duplicated database, server dependencies, credentials, tracking or third-party scripts.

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

Run `python scripts/check_catalog.py` and `node --test web/catalog.test.mjs`. The Node tests use the built-in test runner, with no npm installation. After editing CSV data, run `python scripts/build_catalog.py --write` to regenerate the manifest and source directory. The explorer reads the shard list from the manifest. The browser view computes its counts from the data after loading.

The static page can also be served by GitHub Pages from the root of the default branch.
