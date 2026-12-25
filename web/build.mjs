// Build the entire site locally. No APIs or external scripts are needed at runtime.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync } from "node:fs";
import { resolve, posix, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { Marked } from "marked";
import { slug } from "github-slugger";
import sanitize from "sanitize-html";
import hljs from "highlight.js";
import { renderChart } from "./charts.mjs";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const course = JSON.parse(execFileSync("python3", ["-B", "tools/site_data.py"], {
  encoding: "utf8", maxBuffer: 16 * 1024 * 1024,
}));
const out = resolve("dist");
rmSync(out, { recursive: true, force: true });
mkdirSync(out + "/diagrams", { recursive: true });
const repo = "https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer";
const read = path => readFileSync(path, "utf8");

function internalLink(href, file) {
  if (/^([a-z]+:|\/\/)/i.test(href)) return href;
  const [relative, anchor] = href.split("#");
  const path = relative ? posix.join(posix.dirname(file), relative) : file;
  const suffix = anchor ? "/" + anchor : "";
  if (path === "PLAN.md") return "#/plans" + suffix;
  if (path === "CHECKPOINTS.md") return "#/checkpoints" + suffix;
  if (path === "README.md" || path === "CATALOG.md") {
    return anchor === "offline-quiz" ? "#/quizzes" : "#/";
  }
  const lesson = path.match(/^lessons\/([A-Z]{3}-\d+)\/README.md$/);
  if (lesson) return "#/lesson/" + lesson[1] + suffix;
  const topic = path.match(/^topics\/([A-Z]{3})\.md$/);
  if (topic) return "#/topic/" + topic[1];
  return repo + "/blob/main/" + path + (anchor ? "#" + anchor : "");
}

let charts = 0;
function markdown(source, file, id) {
  const parser = new Marked({
    renderer: {
      heading({ depth, text, tokens }) {
        return `<h${depth} id="${slug(text)}">${this.parser.parseInline(tokens)}</h${depth}>`;
      },
      code({ text, lang }) {
        if (lang === "mermaid") {
          const filename = "diagrams/" + id + "-" + (++charts) + ".svg";
          const diagram = renderChart(text);
          if (!diagram.includes("<text")) throw new Error("Empty diagram in " + file);
          const [, w, h] = diagram.match(/viewBox="0 0 ([.\d]+) ([.\d]+)"/);
          writeFileSync(out + "/" + filename, diagram);
          return `<a class="diagram" target="_blank" rel="noopener" href="${filename}" title="Open full-size diagram"><img width="${Math.ceil(+w)}" height="${Math.ceil(+h)}" loading="lazy" alt="${id} diagram. Open full size in a new tab." src="${filename}"></a>`;
        }
        const language = hljs.getLanguage(lang || "") ? lang : "plaintext";
        return `<pre><code class="language-${language}">${hljs.highlight(text, {language}).value}</code></pre>`;
      },
    },
  });
  return sanitize(parser.parse(source), {
    allowedTags: [...sanitize.defaults.allowedTags, "img", "details", "summary"],
    allowedAttributes: {
      a: ["href", "class", "target", "rel", "title"], img: ["src", "alt", "loading", "width", "height"],
      h2: ["id"], h3: ["id"], h4: ["id"], code: ["class"], span: ["class"],
      td: ["align"], th: ["align"], ol: ["start"],
    },
    transformTags: {
      a(tagName, attribs) {
        if (attribs.href && attribs.class !== "diagram") {
          attribs.href = internalLink(attribs.href, file);
          if (attribs.href.startsWith("https://")) Object.assign(attribs, {target: "_blank", rel: "noopener noreferrer"});
        }
        return {tagName, attribs};
      },
    },
  });
}

for (const lesson of course.lessons) {
  const file = "lessons/" + lesson.id + "/README.md";
  for (const section of lesson.sections) {
    section.html = markdown(section.markdown, file, lesson.id);
    delete section.markdown;
  }
}
for (const topic of course.topics) topic.map = markdown(topic.map, "topics/" + topic.id + ".md", topic.id);
course.checkpoints = markdown(course.checkpoints.split("\n").slice(4).join("\n"), "CHECKPOINTS.md", "checkpoint");
course.plan = markdown(course.plan.split("\n").slice(4).join("\n"), "PLAN.md", "study");
course.repo = repo;
const bundle = await build({
  entryPoints: ["web/app.js", "web/styles.css"],
  bundle: true, external: ["./inter.woff2", "./summit.webp"], minify: true, outdir: out, entryNames: "[name]-[hash]",
  metafile: true, target: ["es2021"], legalComments: "eof",
  plugins: [{
    name: "lessons",
    setup(ctx) {
      ctx.onResolve({filter: /^course-data$/}, () => ({path:"course", namespace:"data"}));
      ctx.onLoad({filter: /.*/, namespace: "data"}, () => ({contents:JSON.stringify(course), loader:"json"}));
    },
  }],
});
const files = Object.keys(bundle.metafile.outputs);
const asset = ext => basename(files.find(path => path.endsWith(ext)));
writeFileSync(out + "/index.html", read("web/index.html")
  .replace("app.js", asset(".js")).replace("styles.css", asset(".css")));
for (const file of ["summit.webp", "mark.svg"]) copyFileSync("web/" + file, out + "/" + file);
copyFileSync("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", out + "/inter.woff2");
writeFileSync(out + "/licenses.txt", ["@fontsource-variable/inter", "lucide"]
  .map(name => read("node_modules/" + name + "/LICENSE")).join("\n\n"));
writeFileSync(out + "/.nojekyll", "");
console.log(`Built ${course.topics.length} topics, ${course.lessons.length} lessons and ${charts} diagrams in dist/`);
