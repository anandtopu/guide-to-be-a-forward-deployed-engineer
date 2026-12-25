# FDE Guide website

[Open the roadmap](https://anandtopu.github.io/guide-to-be-a-forward-deployed-engineer/) · [Edit a lesson](../CONTRIBUTING.md) · [Back to the repository guide](../README.md)

## Run locally

Use Node.js 22 or newer, npm, and Python 3.10+ with SQLite. From the repository root, install the locked build dependencies and start the static site.

```sh
npm ci
npm run build
npm run serve
```

Open [localhost on port 3000](http://localhost:3000/). Rebuild after editing the source. Stop the server with Ctrl+C.

## Edit course content

- Edit the Markdown in `lessons/`, `topics/`, [CATALOG.md](../CATALOG.md) and [PLAN.md](../PLAN.md). Follow [the lesson template](../templates/lesson.md) to preserve section headings, exercise disclosures and quiz formatting.
- [The Python exporter](../tools/site_data.py) uses the same quiz parser as the [standalone quiz](../quiz.html). Run `python3 tools/quiz.py` after changing quiz content, introductions or titles to refresh the standalone file.
- To introduce a new topic, add its section to the catalog and create its Markdown guide. Set a short card description, color and icon in [ui.js](ui.js). A generic book icon is used until you do.
- [The build script](build.mjs) converts Markdown, highlights code and renders diagrams as local SVGs. It bundles the course data with the site in `dist/`. The output is regenerated on every build.

## Check and publish

For changes to lessons or the site, run these checks at the repository root.

```sh
python3 tools/check.py
npm test
npm run build
```

Use `npm run serve` to check a topic and a lesson, a diagram and a practice answer. Search with `/`, open a result with Enter, bookmark it, complete a quiz and mark the lesson complete. Reload and confirm that **My progress** shows the completion and the quiz score separately. Check the menu at a phone width too.

GitHub Pages serves the root of the `gh-pages` branch. After reviewing and pushing the source changes to `main`, a maintainer with push access can publish from the same clean checkout.

```sh
npm run deploy
```

This rebuilds the site and publishes the generated files to `gh-pages` on `origin`. A push to `main` alone leaves the deployed edition unchanged. Check the [Pages deployment](https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer/actions) before sharing an update. Deep links such as [the first lesson](https://anandtopu.github.io/guide-to-be-a-forward-deployed-engineer/#/lesson/DSC-01) use the URL fragment and work without server redirects.

## Learner data

Search runs in the browser. The guide stores lesson completion, recent lessons, bookmarks and best quiz scores in `localStorage` under `fde-roadmap.study.v1`. The theme and grid or list preference have separate keys. **My progress → Reset progress** clears the course record for the current browser after confirmation. Clearing browser site data also removes saved progress. With storage disabled, results last only for the current tab.

The site has no sign-in, analytics or remote progress service. The separate offline quiz has its own scores. It does not exchange results with the website.

## Assets

The site bundles the Inter typeface and Lucide icons. Their licenses are included in the published `licenses.txt`. The original mountain illustration in `summit.webp` was generated for this guide.
