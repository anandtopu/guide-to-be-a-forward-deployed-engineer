import { createSearch } from "./study.js";
import { icon, escape, badge } from "./ui.js";

export function setupSearch(lessons, topics, study, load) {
  const dialog = document.querySelector("#search");
  // Titles and goals are searchable at once. Lesson text joins when its index arrives.
  let lookup = createSearch(lessons, topics);
  let textIndex = "";
  dialog.innerHTML = `<div class="search-input">${icon("Search", 22)}
    <input type="search" autocomplete="off" aria-label="Search lessons and topics"
      placeholder="Search the guide…" role="combobox" aria-expanded="true"
      aria-controls="results" aria-autocomplete="list">
    <button type="button" aria-label="Close search" class="square">${icon("X")}</button>
    </div><p class="eyebrow" aria-live="polite" id="result-caption"></p>
    <div id="results" role="listbox" aria-label="Search results"></div>
    <footer><span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Open</span>
    <span><kbd>Esc</kbd> Close</span></footer>`;
  const input = dialog.querySelector("input");
  const results = dialog.querySelector("#results");
  let cursor;
  function highlight(index, scroll = false) {
    const rows = results.children;
    if (!rows.length) return;
    rows[cursor]?.setAttribute("aria-selected", "false");
    cursor = (index + rows.length) % rows.length;
    rows[cursor].setAttribute("aria-selected", "true");
    input.setAttribute("aria-activedescendant", rows[cursor].id);
    if (scroll) rows[cursor].scrollIntoView({block:"nearest"});
  }
  function update() {
    const q = input.value.trim();
    const matchingTopics = q ? topics.filter(t =>
      (t.title + " " + t.id).toLowerCase().includes(q.toLowerCase())) : [];
    const matches = q ? lookup(q) : study.recent.length
      ? study.recent.slice(0, 5).map(id => lessons.find(l => l.id === id)) : lessons.slice(0, 5);
    const rows = [...matchingTopics, ...matches];
    dialog.querySelector("#result-caption").textContent = q
      ? `${rows.length} result${rows.length === 1 ? "" : "s"}${textIndex === "ready" ? "" :
        textIndex === "failed" ? " in titles. The lesson text did not load" : " in titles. Loading the lesson text…"}`
      : study.recent.length ? "Recently viewed" : "Start exploring";
    results.innerHTML = rows.map((r, i) => {
      const topic = r.topic ? topics.find(t => t.id === r.topic) : r;
      const meta = r.topic ? `${r.id} · ${topic.title}` : `Topic · ${topic.lessons.length} lessons`;
      return `<a tabindex="-1" role="option" id="match-${i}" aria-selected="false" data-index="${i}"
        href="#/${r.topic ? "lesson" : "topic"}/${r.id}">${badge(topic, 19)}
        <span>${escape(r.title)}<small>${escape(meta)}</small></span>${icon("ChevronRight", 16)}</a>`;
    }).join("") || '<p class="no-results">Try another term, such as “SQL”, “retry” or “interview”.</p>';
    results.scrollTop = 0;
    input.removeAttribute("aria-activedescendant");
    highlight(0);
  }
  async function loadIndex() {
    if (textIndex === "ready" || textIndex === "loading") return;
    textIndex = "loading";
    try {
      const found = await load("search");
      lookup = createSearch(lessons.map(l => ({...l, body: found[l.id]})), topics);
      textIndex = "ready";
    } catch { textIndex = "failed"; }
    if (dialog.open) update();
  }
  function show() {
    if (document.body.classList.contains("menu-open")) document.querySelector("#close-menu").click();
    input.value = "";
    update();
    dialog.showModal();
    input.focus();
    loadIndex();
  }
  document.querySelector("#find").onclick = show;
  dialog.querySelector("button").onclick = () => dialog.close();
  dialog.addEventListener("click", e => {
    if (e.target.closest("a") || e.target === dialog) dialog.close();
  });
  input.addEventListener("input", update);
  results.addEventListener("pointermove", e => {
    const row = e.target.closest("a");
    if (row) highlight(Number(row.dataset.index));
  });
  input.addEventListener("keydown", e => {
    if (["ArrowUp","ArrowDown","Enter"].includes(e.key)) {
      e.preventDefault();
      if (e.key === "Enter") results.children[cursor]?.click();
      else highlight(cursor + (e.key === "ArrowUp" ? -1 : 1), true);
    }
  });
  document.addEventListener("keydown", e => {
    if (document.querySelector("dialog[open]") || e.target.matches("input, textarea, select")) return;
    if (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
      e.preventDefault();
      show();
    }
  });
}
