import course from "course-data";
import { icon, badge, descriptions, stats, meter, escape as esc } from "./ui.js";
import { createStudy, storageKey } from "./study.js";
import { setupSearch } from "./search.js";
import { renderQuiz } from "./quiz.js";

const { lessons, topics, repo } = course;
const study = createStudy(lessons);
const findLesson = id => lessons.find(l => l.id === id);
const findTopic = id => topics.find(t => t.id === id);
const count = items => items.filter(l => study.completed.has(l.id)).length;
const percent = items => Math.round(count(items) / items.length * 100);
const topicPreview = t => t.lessons.find(l => !study.completed.has(l.id)) || t.lessons[0];
const $ = selector => document.querySelector(selector);
const main = $("#main");
const sidebar = $("#sidebar");
const mobile = matchMedia("(max-width: 920px)");
const brand = '<a class="brand" href="#/"><img src="./mark.svg" alt="">FDE Guide</a>';

for (const t of topics) {
  [t.icon, t.color, t.description] = descriptions[t.id] || ["BookOpen", "blue", t.intro];
  t.lessons = lessons.filter(l => l.topic === t.id);
}
const nav = [
  ["", "Map", "Roadmap"], ["plans", "CalendarDays", "Study plans"],
  ["quizzes", "ListChecks", "Quizzes"], ["bookmarks", "Bookmark", "Bookmarks"],
  ["progress", "ChartNoAxesColumn", "My progress"],
];
const navLink = ([key, symbol, label]) =>
  `<a class="nav-link" data-page="${key}" href="#/${key}">${icon(symbol, 19)}${label}</a>`;
sidebar.innerHTML = `<div class="brand-row">${brand}
  <button id="close-menu" class="square mobile" aria-label="Close menu">${icon("X")}</button></div>
  <div class="nav-scroll">
    <nav aria-label="Main">${nav.map(navLink).join("")}</nav>
    <details class="topic-nav" open><summary class="eyebrow">Topics ${icon("ChevronDown", 15)}</summary>
    <nav aria-label="Topics">${topics.map(t => navLink(["topic/" + t.id, t.icon, esc(t.title)])).join("")}</nav></details>
  </div>
  <a class="sidebar-progress" href="#/progress"></a>`;

$("#toolbar").innerHTML = `<div class="wrap bar">
  <button type="button" class="square mobile" id="menu" aria-label="Open menu" aria-controls="sidebar">${icon("Menu", 22)}</button>
  ${brand}
  <button id="find" aria-label="Search lessons and topics">${icon("Search", 19)}
    <span>Search lessons, topics, concepts...</span><kbd>/</kbd></button>
  <div class="tools">
    <a href="${repo}" target="_blank" rel="noopener noreferrer" aria-label="View on GitHub">
    <svg width="19" height="19" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.55 7.55 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>
    <span>GitHub</span>${icon("ArrowUpRight", 14)}</a>
    <span class="divider"></span><button type="button" id="theme" class="square"></button>
  </div></div>`;

function theme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  $("#theme").innerHTML = icon(dark ? "Sun" : "Moon", 20);
  $("#theme").setAttribute("aria-label", label);
  $("#theme").title = label;
}
theme(document.documentElement.dataset.theme === "dark");
$("#theme").onclick = () => {
  theme(document.documentElement.dataset.theme !== "dark");
  try { localStorage.setItem("fde.theme", document.documentElement.dataset.theme); } catch {}
};

function menu(open) {
  const visible = mobile.matches && open;
  document.body.classList.toggle("menu-open", visible);
  $("#menu").setAttribute("aria-expanded", String(visible));
  $("#backdrop").hidden = !visible;
  sidebar.inert = mobile.matches && !visible;
  $("#toolbar").inert = main.inert = visible;
  if (visible) $("#close-menu").focus();
}
menu(false);
mobile.addEventListener("change", () => menu(false));
$("#menu").onclick = () => menu(true);
$("#backdrop").onclick = $("#close-menu").onclick = () => { menu(false); $("#menu").focus(); };
sidebar.onclick = e => { if (mobile.matches && e.target.closest("a")) menu(false); };
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && document.body.classList.contains("menu-open")) $("#close-menu").click();
});
$(".skip").onclick = e => { e.preventDefault(); main.focus(); };

let timer;
function notify(message) {
  clearTimeout(timer);
  $("#notification").textContent = message;
  timer = setTimeout(() => { $("#notification").textContent = ""; }, 2600);
}
function syncProgress() {
  $(".sidebar-progress").innerHTML = `<div>Course progress <strong>${percent(lessons)}%</strong></div>
    ${meter(study.completed.size, lessons.length, "Course progress")}
    <small>${study.completed.size} of ${lessons.length} lessons completed</small>
    ${study.persistent ? "" : "<small>Progress lasts for this tab only.</small>"}`;
}

function layout(title, html, cls = "") {
  document.title = title ? `${title} · FDE Guide` : "FDE Guide · Forward Deployed Engineer Roadmap";
  main.innerHTML = `<div class="wrap ${cls}">${html}</div>`;
}

const link = (l, text, cls = "primary") => `<a href="#/lesson/${l.id}" class="${cls}">${esc(text)}${icon("ArrowRight", 18)}</a>`;
const sectionTitle = (title, subtitle) => `<h1>${esc(title)}</h1><p class="subtitle">${esc(subtitle)}</p>`;
const back = (url, text) => `<a class="back" href="#/${url}">${icon("ArrowLeft", 16)}${esc(text)}</a>`;
const empty = (symbol, title, text) => `<div class="empty">${icon(symbol, 32)}
  <h2>${title}</h2><p>${text}</p><a href="#/" class="secondary">Explore topics</a></div>`;

function nextLesson() {
  const latest = study.recent.map(findLesson)[0];
  if (latest && !study.completed.has(latest.id)) return latest;
  const start = latest ? lessons.indexOf(latest) + 1 : 0;
  return lessons.slice(start).find(l => !study.completed.has(l.id)) ||
    lessons.find(l => !study.completed.has(l.id)) || lessons[0];
}

function topicCard(t) {
  const n = count(t.lessons);
  return `<a class="topic-card" href="#/topic/${t.id}">
    ${badge(t, 25)}
    <div class="topic-copy"><h3>${esc(t.title)}</h3><p>${esc(t.description)}</p></div>
    <div class="meta">${stats(t.lessons)}</div>
    <span class="corner ${n ? "started" : ""}">${n === t.lessons.length ? icon("CircleCheck", 21)
      : n ? `${n}/${t.lessons.length}` : icon("ArrowUpRight", 19)}</span></a>`;
}

let view = "grid";
try { if (localStorage.getItem("fde.topics.view") === "list") view = "list"; } catch {}
let filter = "all";

function roadmap() {
  const active = nextLesson();
  const started = study.recent.length || study.completed.size;
  const finished = study.completed.size === lessons.length;
  layout("", `<section class="hero">
    <div class="landscape"></div><div class="hero-content">
    <h1>Forward Deployed<br>Engineer Roadmap</h1>
    <div class="meta"><span class="pair">${icon("Layers", 17)}${topics.length} topics</span>${stats(lessons)}</div>
    <div class="hero-action">${finished ? '<a href="#/progress" class="primary">View progress</a>' :
      link(active, started ? "Continue learning" : "Start learning")}
      ${started && !finished ? `<span title="${esc(active.title)}">${active.id}</span>` : ""}</div>
    </div></section>
    <div class="section-bar"><h2>Explore topics</h2><div class="controls">
      <label class="filter"><select aria-label="Filter topics by progress">
        <option value="all">All topics</option><option value="new">Not started</option>
        <option value="started">In progress</option><option value="done">Completed</option>
      </select>${icon("ChevronDown", 16)}</label>
      <div class="views" role="group" aria-label="Topic layout">
        <button data-view="grid" aria-label="Grid view" title="Grid view">${icon("LayoutGrid", 17)}</button>
        <button data-view="list" aria-label="List view" title="List view">${icon("List", 19)}</button>
      </div>
    </div></div><div id="topics"></div>`);
  function showTopics() {
    const visible = topics.filter(t => {
      const n = count(t.lessons);
      return filter === "all" || filter === (n === 0 ? "new" : n === t.lessons.length ? "done" : "started");
    });
    $("#topics").className = view;
    $("#topics").innerHTML = visible.map(topicCard).join("") ||
      `<div class="empty"><p>No topics match this filter yet.</p><button class="secondary" id="all-topics">Show all topics</button></div>`;
    if (!visible.length) $("#all-topics").onclick = () => {
      filter = $(".filter select").value = "all"; showTopics();
    };
    document.querySelectorAll("[data-view]").forEach(button =>
      button.setAttribute("aria-pressed", String(view === button.dataset.view)));
  }
  $(".filter select").value = filter;
  $(".filter select").onchange = e => { filter = e.target.value; showTopics(); };
  document.querySelectorAll("[data-view]").forEach(button => button.onclick = () => {
    view = button.dataset.view;
    try { localStorage.setItem("fde.topics.view", view); } catch {}
    showTopics();
  });
  showTopics();
}

function bookmarkButton(l) {
  const saved = study.saved.has(l.id);
  const label = saved ? "Remove bookmark" : "Bookmark lesson";
  return `<button class="square save" data-save="${l.id}" aria-pressed="${saved}" aria-label="${label}" title="${label}">${icon(saved ? "BookmarkCheck" : "Bookmark", 19)}</button>`;
}

function rows(items, quizMode = false) {
  return `<div class="lesson-list">${items.map(l => {
    const done = study.completed.has(l.id);
    const score = study.scores.get(l.id);
    const status = quizMode ? score !== undefined : done;
    const detail = quizMode ? `${l.questions.length} questions` : `${l.minutes} min · ${esc(l.level)}`;
    return `<div class="lesson-row">
      <a href="#/${quizMode ? "quiz" : "lesson"}/${l.id}">
        <span class="pair ${status ? "done" : "unfinished"}" title="${status ? "Completed" : "Not completed"}">
          ${icon(status ? "CircleCheck" : quizMode ? "ListChecks" : "Circle", 20)}</span>
        <div class="row-info"><small>${l.id} · ${detail}</small><h3>${esc(l.title)}</h3></div>
        ${score === undefined ? "" : `<span class="best">Best ${score}/${l.questions.length}</span>`}
        ${icon("ChevronRight", 17)}</a>${quizMode ? "" : bookmarkButton(l)}</div>`;
  }).join("")}</div>`;
}

function topic(t) {
  const n = count(t.lessons);
  const first = topicPreview(t);
  layout(t.title, `${back("", "Roadmap")}
    <div class="topic-heading">${badge(t, 29)}<h1>${esc(t.title)}</h1></div>
    <p class="subtitle">${esc(t.intro)}</p><div class="meta">${stats(t.lessons)}</div>
    <div class="topic-progress"><div><b>${n} of ${t.lessons.length} lessons completed</b>
      ${meter(n,t.lessons.length,t.title)}</div>
      ${link(first, !n ? "Start topic" : n < t.lessons.length ? "Continue topic" : "Review topic")}</div>
    <h2 class="subheading">Lessons</h2>${rows(t.lessons)}
    ${t.map ? `<section class="prose"><h2 class="subheading">How the lessons connect</h2>${t.map}</section>` : ""}
    <section class="prose field-cases">
      <h2 class="subheading">Field cases</h2>
      <p>Try a customer decision in about five extra minutes. Make your call before opening the answer. All examples use fictional data.</p>
      <ul>${t.lessons.map(l => `<li><a href="#/lesson/${l.id}/field-case">${l.id} · ${esc(l.caseTitle)}</a></li>`).join("")}</ul>
    </section>
    <section class="challenge prose"><h2>${icon("Target", 21)}Topic challenge</h2>
      <p>${esc(t.challenge)}</p><details><summary>Check your reasoning</summary><p>${esc(t.answer)}</p></details>
    </section>`, "narrow");
}

function bookmarks() {
  layout("Bookmarks", sectionTitle("Bookmarks", "Keep lessons here to revisit them later.") +
    (study.saved.size ? rows([...study.saved].reverse().map(findLesson)) :
      empty("Bookmark", "No bookmarks yet", "Use the bookmark icon beside a lesson to save it here.")), "narrow");
}

function mountQuiz(l, inline = false) {
  const next = lessons[lessons.indexOf(l) + 1];
  renderQuiz($("#quiz-box"), l, {
    best: study.scores.get(l.id),
    onScore: score => { study.recordScore(l.id, score); syncProgress(); },
    onNext: () => {
      if (inline) $("#interview").scrollIntoView({block: "start"});
      else location.hash = next ? "#/quiz/" + next.id : "#/progress";
    },
    nextLabel: inline ? "Interview practice" : next ? "Next quiz" : "View progress",
  });
}
function quizzes() {
  const total = lessons.reduce((n,l) => n + l.questions.length, 0);
  layout("Quizzes", sectionTitle("Quizzes", `${total} questions across ${lessons.length} quizzes. Check your answers, review explanations and improve your best scores.`) +
    `<p><a href="#/checkpoints" class="secondary">${icon("Target", 18)}Mixed checkpoints · 40 questions</a></p>
    <div class="section-bar quiz-bar"><strong>${study.scores.size} of ${lessons.length} quizzes taken</strong>
      <label class="filter"><select aria-label="Choose a quiz topic"><option value="">All topics</option>
      ${topics.map(t => `<option value="${t.id}">${esc(t.title)}</option>`).join("")}
      </select>${icon("ChevronDown", 16)}</label></div><div id="quiz-list"></div>`, "narrow");
  const update = () => {
    const id = $(".filter select").value;
    $("#quiz-list").innerHTML = topics.filter(t => !id || id === t.id)
      .map(t => `<h2 class="subheading">${esc(t.title)}</h2>${rows(t.lessons, true)}`).join("");
  };
  $(".filter select").onchange = update;
  update();
}
function checkpoints() {
  layout("Checkpoints", `${back("quizzes", "Quizzes")}<h1>Checkpoints</h1>
    <article class="prose">${course.checkpoints}</article>`, "narrow");
  enhanceReading();
}

function quiz(l) {
  layout(l.title + " quiz", `${back("quizzes", "All quizzes")}
    <p class="eyebrow">Quiz · ${l.id}</p><h1>${esc(l.title)}</h1>
    <div class="quiz-tools"><a href="#/lesson/${l.id}" target="_blank" rel="noopener">${icon("BookOpen", 17)}Review lesson ${icon("ArrowUpRight", 15)}</a></div>
    <div id="quiz-box"></div>`, "reading");
  mountQuiz(l);
}

function progress() {
  const recent = study.recent.slice(0, 4).map(findLesson);
  const complete = study.completed.size === lessons.length;
  const perfect = lessons.filter(l => study.scores.get(l.id) === l.questions.length).length;
  layout("My progress", `${sectionTitle("My progress",study.persistent ? "Your progress and bookmarks are saved in this browser on this device." : "Browser storage is unavailable. Your progress lasts for this tab only.")}
    <div class="progress-grid">
      ${[[percent(lessons) + "%", "Course complete"], [study.completed.size, "Lessons completed"],
        [study.scores.size, "Quizzes taken"], [perfect, "Perfect scores"]].map(([value,label]) =>
        `<div><b>${value}</b>${label}</div>`).join("")}
    </div>
    ${complete ? '<p class="success">All lessons completed. Try a quiz or revisit a topic below.</p>' :
      link(nextLesson(), recent.length || study.completed.size ? "Continue learning" : "Start learning")}
    ${recent.length ? '<h2 class="subheading">Recently viewed</h2>' + rows(recent) : ""}
    <h2 class="subheading">Progress by topic</h2>
    <p class="hint">Mark a lesson complete when you finish it. Quiz scores are tracked separately.</p>
    <div class="lesson-list">${topics.map(t => `<a class="progress-row" href="#/topic/${t.id}">
      ${badge(t, 19)}<strong>${esc(t.title)}</strong>
      ${meter(count(t.lessons),t.lessons.length,t.title)}<span>${count(t.lessons)} / ${t.lessons.length}</span>
      ${icon("ChevronRight", 16)}</a>`).join("")}</div>
    <button id="clear" class="secondary">Reset progress</button>`, "narrow");
  $("#clear").onclick = () => {
    const dialog = $("#reset");
    dialog.innerHTML = `<h2 id="reset-title">Reset your progress?</h2><p>This clears all lesson completions, quiz scores, recent lessons and bookmarks in this browser. This cannot be undone.</p>
      <div class="tools"><button class="secondary" autofocus>Cancel</button><button class="primary danger">Reset progress</button></div>`;
    dialog.querySelector(".secondary").onclick = () => dialog.close();
    dialog.querySelector(".danger").onclick = () => { study.reset(); dialog.close(); progress(); syncProgress(); notify("Progress cleared"); };
    dialog.showModal();
  };
}
function studyPlans() {
  const choices = [
    ["Database","audit-a-pickup-dashboard","30-minute SQL lab"],
    ["Clock3","start-with-one-case","Two-hour introduction"],
    ["CalendarDays","ten-sessions-before-an-interview","Ten interview sessions"],
    ["Map","twelve-week-roadmap","Twelve-week roadmap"],
    ["Compass","start-from-your-background","Start from your background"],
    ["BriefcaseBusiness","six-week-project-path","Six-week project path"],
    ["Layers","portfolio-projects","Portfolio projects"],
    ["MessagesSquare","mock-interview","50-minute mock interview"],
  ];
  layout("Study plans", `<h1>Study plans</h1>
    <div class="plan-options">${choices.map(([symbol, id, label]) =>
      `<a href="#/plans/${id}">${icon(symbol, 21)}${label}${icon("ChevronRight", 16)}</a>`).join("")}</div>
    <article class="prose">${course.plan}</article>`, "narrow");
  enhanceReading();
}

function enhanceReading() {
  for (const table of main.querySelectorAll("table")) {
    const wrapper = document.createElement("div");
    wrapper.className = "table-scroll";
    wrapper.tabIndex = 0;
    table.before(wrapper);
    wrapper.append(table);
  }
  for (const pre of main.querySelectorAll("pre")) {
    const code = pre.querySelector("code");
    if (!code) continue;
    const toolbar = document.createElement("div");
    toolbar.className = "code-tools";
    const language = code.className.replace("language-", "");
    toolbar.innerHTML = `<span>${esc(language)}</span>
      <button>${icon("Copy", 15)}Copy</button>`;
    pre.before(toolbar);
    toolbar.querySelector("button").onclick = async e => {
      const button = e.currentTarget;
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.innerHTML = icon("Check", 15) + "Copied";
        setTimeout(() => { button.innerHTML = icon("Copy", 15) + "Copy"; }, 2000);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        notify("Code selected. Use your device’s copy command.");
      }
    };
  }
}

let currentLesson;
function completionButton(l) {
  const done = study.completed.has(l.id);
  return `<button type="button" class="secondary completion" aria-pressed="${done}" data-complete="${l.id}">
    ${icon(done ? "CircleCheck" : "Circle", 17)}${done ? "Completed" : "Mark complete"}</button>`;
}

function lessonPage(l) {
  study.visit(l.id);
  const t = findTopic(l.topic);
  const sections = l.sections.slice();
  sections.splice(sections.findIndex(s => s.id === "interview"), 0, {id:"quiz", title:"Quiz"});
  const jumps = sections.map(s => `<a href="#/lesson/${l.id}/${s.id}" data-jump="${s.id}">${esc(s.title)}</a>`).join("");
  const before = lessons[lessons.indexOf(l) - 1];
  const after = lessons[lessons.indexOf(l) + 1];
  layout(l.title, `${back("topic/" + l.topic, t.title)}
    <div class="lesson-grid"><article>
    <div class="lesson-meta"><span class="eyebrow">${l.id}</span> · Lesson ${t.lessons.indexOf(l)+1} of ${t.lessons.length}</div>
    <h1>${esc(l.title)}</h1>
    <div class="lesson-toolbar">
      <div class="meta"><span class="pair">${icon("Clock3", 16)}${l.minutes} min</span>
      <span class="pair">${icon("ChartNoAxesColumn", 16)}${esc(l.level)}</span></div>
      <div class="controls">${bookmarkButton(l)}${completionButton(l)}</div>
    </div>
    <div class="goal"><strong>${icon("Target", 18)}Learning goal</strong>${esc(l.goal)}</div>
    ${l.needs.length ? `<div class="needs">Builds on ${l.needs.map(id => `<a href="#/lesson/${id}" title="${esc(findLesson(id).title)}">${id}</a>`).join(", ")}</div>` : ""}
    <details class="mobile-jumps"><summary>In this lesson</summary>${jumps}</details>
    ${sections.map(s => `<section id="${s.id}" class="lesson-part">
      <h2>${esc(s.title)}</h2>
      ${s.id === "quiz" ? '<div id="quiz-box"></div>' : `<div class="prose">${s.html}</div>`}
    </section>`).join("")}
    <div class="end"><div>${completionButton(l)}<a href="${repo}/blob/main/lessons/${l.id}/README.md" target="_blank" rel="noopener">Lesson on GitHub ${icon("ArrowUpRight", 15)}</a></div>
    <div>${before ? `<a class="secondary" href="#/lesson/${before.id}">${icon("ArrowLeft", 17)}Previous</a>` : ""}
    ${after ? link(after, "Next lesson") : '<a class="primary" href="#/progress">My progress</a>'}</div></div>
    </article>
    <nav id="outline" aria-label="Lesson sections">
      <p class="eyebrow">In this lesson</p>${jumps}
      <a class="return-topic" href="#/topic/${t.id}">${icon("List",16)}All topic lessons</a>
    </nav></div>`);
  currentLesson = l;
  enhanceReading();
  mountQuiz(l, true);
}

function activeSection() {
  if (!currentLesson) return;
  const sections = main.querySelectorAll(".lesson-part");
  let active = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top > 150) break;
    active = section;
  }
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) active = sections[sections.length - 1];
  main.querySelectorAll("#outline [data-jump]").forEach(a => {
    a.classList.toggle("here", a.dataset.jump === active.id);
  });
}
window.addEventListener("scroll", activeSection, {passive:true});

main.addEventListener("click", e => {
  const jump = e.target.closest("[data-jump]");
  if (jump) $(".mobile-jumps").open = false;
  const save = e.target.closest("[data-save]");
  const complete = e.target.closest("[data-complete]");
  if (save) {
    const l = findLesson(save.dataset.save);
    study.toggleSaved(l.id);
    if (location.hash === "#/bookmarks") bookmarks();
    else {
      save.outerHTML = bookmarkButton(l);
      main.querySelector(`[data-save="${l.id}"]`).focus({preventScroll:true});
    }
    notify(study.saved.has(l.id) ? "Lesson bookmarked" : "Bookmark removed");
  } else if (complete) {
    const l = findLesson(complete.dataset.complete);
    study.toggleComplete(l.id);
    const buttons = [...main.querySelectorAll("[data-complete]")];
    const index = buttons.indexOf(complete);
    buttons.forEach(b => { b.outerHTML = completionButton(l); });
    main.querySelectorAll("[data-complete]")[index].focus({preventScroll:true});
    notify(study.completed.has(l.id) ? "Lesson completed" : "Lesson marked incomplete");
  } else return;
  syncProgress();
});

function route() {
  document.querySelector("dialog[open]")?.close();
  menu(false);
  const [page, id, section] = location.hash.replace(/^#\/?/, "").split("/");
  const t = findTopic(id);
  const l = findLesson(id);
  const target = (["plans", "checkpoints"].includes(page) ? id : section) || "";
  const sameLesson = page === "lesson" && l && l === currentLesson;
  if (!sameLesson) {
    currentLesson = null;
    if (!page) roadmap();
    else if (page === "topic" && t) topic(t);
    else if (page === "lesson" && l) lessonPage(l);
    else if (page === "quizzes") quizzes();
    else if (page === "quiz" && l) quiz(l);
    else if (page === "bookmarks") bookmarks();
    else if (page === "progress") progress();
    else if (page === "plans") studyPlans();
    else if (page === "checkpoints") checkpoints();
    else layout("Page not found", empty("Search", "Page not found", "Choose a topic to continue."));
    main.focus({preventScroll:true});
  }
  const selected = page === "lesson" && l ? "topic/" + l.topic : page === "topic" && t ? "topic/" + t.id :
    ["quiz", "checkpoints"].includes(page) ? "quizzes" : page;
  for (const a of sidebar.querySelectorAll("[data-page]")) {
    if (a.dataset.page === selected) a.setAttribute("aria-current","page");
    else a.removeAttribute("aria-current");
  }
  const selectedNav = sidebar.querySelector('[aria-current="page"]');
  if (selectedNav && !mobile.matches) selectedNav.scrollIntoView({block:"nearest"});
  syncProgress();
  const dest = target && document.getElementById(target);
  if (dest && main.contains(dest)) {
    dest.tabIndex = -1;
    dest.focus({preventScroll:true});
    dest.scrollIntoView();
  } else scrollTo(0,0);
  activeSection();
}
document.addEventListener("click", e => {
  const a = e.target.closest("a");
  if (a?.hash && a.hash === location.hash && a.target !== "_blank") {
    e.preventDefault();
    route();
  }
});
// Keep a quiz attempt intact when a learner reviews a lesson in another tab.
window.addEventListener("storage", event => {
  if (event.key !== storageKey) return;
  study.restore(event.newValue);
  syncProgress();
  if (currentLesson) {
    main.querySelectorAll("[data-complete]").forEach(b => { b.outerHTML = completionButton(currentLesson); });
    main.querySelector("[data-save]").outerHTML = bookmarkButton(currentLesson);
  } else if (location.hash === "#/progress") progress();
  else if (location.hash === "#/bookmarks") bookmarks();
  else if (location.hash === "#/" || !location.hash) roadmap();
  else if (location.hash.startsWith("#/topic/")) {
    const t = findTopic(location.hash.split("/")[2]);
    if (t) topic(t);
  }
});
setupSearch(lessons, topics, study);
window.addEventListener("hashchange", route);
route();
