# FDE Guide website

[Open the roadmap](https://anandtopu.github.io/guide-to-be-a-forward-deployed-engineer/) · [Edit a lesson](../CONTRIBUTING.md) · [Back to the repository guide](../README.md)

## Run locally

Use Node.js 22.15 or newer, npm, and Python 3.10+ with SQLite. From the repository root, install the locked build dependencies and start the static site.

```sh
npm ci
npm run build
npm run serve
```

Open [localhost on port 3000](http://localhost:3000/). Rebuild after editing the source. Stop the server with Ctrl+C.

## Edit course content

- Edit the Markdown in `lessons/`, `topics/`, [CATALOG.md](../CATALOG.md), [PLAN.md](../PLAN.md) and [CHECKPOINTS.md](../CHECKPOINTS.md). Follow [the lesson template](../templates/lesson.md) to preserve section headings, exercise disclosures and quiz formatting.
- [The Python exporter](../tools/site_data.py) uses the same quiz parser as the [standalone quiz](../quiz.html). Run `python3 tools/quiz.py` after changing quiz content, introductions or titles to refresh the standalone file. Run `python3 tools/maps.py` after changing the catalog to redraw the topic maps, `python3 tools/levels.py` to regroup lessons by level and `python3 tools/glossary.py` to rebuild the glossary.
- To introduce a new topic, add its section to the catalog and create its Markdown guide. Set a short card description, color and icon in [ui.js](ui.js). A generic book icon is used until you do.
- [The build script](build.mjs) converts Markdown, highlights code and draws every diagram twice as a local SVG, once for the reading column and once for a phone. It writes the text of each lesson, topic guide and study page to its own file in `dist/content/`, with a word list for search, so the site loads only the page a reader opens. The output is regenerated on every build.

### How diagrams are drawn

[charts.mjs](charts.mjs) reads the Mermaid source and keeps the text at 16px in boxes and 14px on arrows and axes. It wraps labels and changes the layout until the drawing fits 700px for the column and 360px for a phone. [sequence.mjs](sequence.mjs) draws the sequence diagrams. [outline.mjs](outline.mjs) turns a wide flowchart into an indented outline on a phone. Readers can select any diagram to zoom in, which [viewer.js](viewer.js) handles.

The build stops with an explanation if a diagram has text that is too small, is far too wide, or has unrelated arrows on the same line. Split the diagram or shorten its labels to fix it. A few settings inside `beautiful-mermaid` are changed as it loads, so its version is pinned. The build also stops if an update moves one of those settings.

## Check and publish

For changes to lessons or the site, run these checks at the repository root.

```sh
python3 tools/check.py
npm test
npm run build
```

Use `npm run serve` to check a topic and a lesson, a diagram and a practice answer. Search with `/`, open a result with Enter, bookmark it, complete a quiz and mark the lesson complete. Reload and confirm that **My progress** shows the completion and the quiz score separately. Open a diagram in the zoom view and close it with Escape. Check the menu and a diagram at a phone width too.

### Automatic publishing

Each push or merge to `main` starts the [Pages workflow](https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer/actions/workflows/pages.yml). No separate deployment command is needed.

1. **Test and build** checks the lessons, offline quiz and examples, runs the website tests and builds `dist/`. If a check fails, the published site stays unchanged.
2. **Publish the tested site** copies that build to `gh-pages` if the source commit is still the latest on `main`. GitHub Pages serves the root of this branch. Keep edits on the source branch because publishing replaces the generated files.
3. The workflow requests a Pages build, waits for it to succeed and checks that the live [revision.txt](https://anandtopu.github.io/guide-to-be-a-forward-deployed-engineer/revision.txt) matches the source commit on `main`. You can also open [the first lesson](https://anandtopu.github.io/guide-to-be-a-forward-deployed-engineer/#/lesson/DSC-01) to check the guide.

If a run fails, open the failed step in Actions. For a stale quiz, run `python3 tools/quiz.py` and commit the refreshed `quiz.html` with your changes. To retry a temporary failure, select **Run workflow** on `main`. Maintainers with an authenticated [GitHub CLI](https://cli.github.com/) can also run `npm run deploy` to start this same workflow on GitHub’s copy of `main`. Local edits stay local.

## Learner data

Search runs in the browser. The guide stores lesson completion, recent lessons, bookmarks and best quiz scores in `localStorage` under `fde-roadmap.study.v1`. The theme and grid or list preference have separate keys. **My progress → Reset progress** clears the course record for the current browser after confirmation. Clearing browser site data also removes saved progress. With storage disabled, results last only for the current tab.

The site has no sign-in, analytics or remote progress service. The separate offline quiz has its own scores. It does not exchange results with the website.

## Assets

The site bundles the Inter typeface and Lucide icons. Their licenses are included in the published `licenses.txt`. The original mountain illustration in `summit.webp` was generated for this guide.
