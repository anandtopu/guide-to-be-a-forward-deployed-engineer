import test from "node:test";
import assert from "node:assert/strict";
import { createStudy, createSearch } from "./study.js";

const lessons = [
  { id: "DAT-01", topic: "DAT", title: "Joins", goal: "Preserve empty accounts",
    questions: [{}, {}, {}], sections: [{ title: "Practice", markdown: "Use `SQL` and [a guide](https://github.com/sample)." }] },
  { id: "ENG-01", topic: "ENG", title: "Git", goal: "Review SQL changes",
    questions: [{}, {}], body: "Review a C++ client for HTTP errors." },
  { id: "RET-01", topic: "RET", title: "Search and citations", goal: "Find a résumé",
    questions: [{}], sections: [{ title: "Hybrid search", markdown: "Index text." }] },
];

function mockStorage(t, descriptor = {}) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const items = new Map();
  const store = {
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
    removeItem: key => items.delete(key),
  };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true, get: () => store, ...descriptor,
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  });
  return items;
}

test("visits, bookmarks and best scores survive reload independently of completion", t => {
  mockStorage(t);
  const study = createStudy(lessons);
  assert.equal(study.persistent, true);
  for (const id of ["DAT-01", "ENG-01", "DAT-01", "DAT-01", "unknown"]) study.visit(id);
  study.toggleSaved("DAT-01");
  study.toggleSaved("RET-01");
  study.toggleSaved("RET-01");
  for (const score of [0, 3, 1, 4, 1.5, "3"]) study.recordScore("DAT-01", score);
  study.recordScore("ENG-01", 0);
  study.recordScore("ENG-01", 3);
  study.recordScore("unknown", 1);
  assert.equal(study.completed.size, 0);
  study.toggleComplete("ENG-01");
  const next = createStudy(lessons);
  assert.deepEqual(next.recent, ["DAT-01", "ENG-01"]);
  assert.deepEqual([...next.saved], ["DAT-01"]);
  assert.deepEqual([...next.completed], ["ENG-01"]);
  assert.deepEqual([...next.scores], [["DAT-01", 3], ["ENG-01", 0]]);
  next.toggleComplete("ENG-01");
  assert.equal(createStudy(lessons).completed.size, 0);
});

test("malformed and stale data is ignored without erasing valid state", t => {
  const items = mockStorage(t);
  createStudy(lessons).visit("DAT-01");
  const [key] = items.keys();
  items.set(key, "{");
  const fresh = createStudy(lessons);
  assert.deepEqual(fresh.recent, []);
  assert.equal(fresh.persistent, true);
  items.set(key, JSON.stringify({
    completed: ["DAT-01", "gone"], saved: "ENG-01", recent: ["gone", "RET-01", "RET-01"],
    scores: { "DAT-01": -1, "ENG-01": 2, "RET-01": 2, gone: 1 },
  }));
  const study = createStudy(lessons);
  assert.deepEqual([...study.completed], ["DAT-01"]);
  assert.equal(study.saved.size, 0);
  assert.deepEqual(study.recent, ["RET-01"]);
  assert.deepEqual([...study.scores], [["ENG-01", 2]]);
});

test("reset clears only the course save, including data in memory", t => {
  const items = mockStorage(t);
  items.set("another-app", "keep");
  const study = createStudy(lessons);
  study.visit("DAT-01");
  study.toggleSaved("DAT-01");
  study.toggleComplete("RET-01");
  study.recordScore("ENG-01", 1);
  study.reset();
  assert.deepEqual([...items], [["another-app", "keep"]]);
  assert.deepEqual([study.recent.length, study.saved.size, study.completed.size, study.scores.size], [0, 0, 0, 0]);
});

test("blocked storage retains progress in memory", t => {
  mockStorage(t, { get() { throw new Error("blocked"); } });
  const study = createStudy(lessons);
  study.toggleComplete("DAT-01");
  assert.equal(study.persistent, false);
  assert.ok(study.completed.has("DAT-01"));
  study.reset();
  assert.equal(study.completed.size, 0);
});

test("quota failures retain progress in memory", t => {
  mockStorage(t);
  globalThis.localStorage.setItem = () => { throw new Error("full"); };
  const full = createStudy(lessons);
  full.toggleSaved("RET-01");
  assert.equal(full.persistent, false);
  assert.ok(full.saved.has("RET-01"));
});

const search = createSearch(lessons, [
  { id: "DAT", title: "Data and SQL" }, { id: "ENG", title: "Software engineering" },
  { id: "RET", title: "Search and retrieval" },
]);
const ids = query => search(query).map(l => l.id);

test("search matches across fields and handles punctuation, case and partial words", () => {
  assert.deepEqual(search(" "), lessons);
  assert.deepEqual(ids("DAT-01"), ["DAT-01"]);
  assert.deepEqual(ids("dat 01"), ["DAT-01"]);
  assert.deepEqual(ids("DAT-99"), []);
  assert.deepEqual(ids("dat"), ["DAT-01"]);
  assert.deepEqual(ids("dat01"), ["DAT-01"]);
  assert.deepEqual(ids("SQL"), ["DAT-01", "ENG-01"]);
  assert.deepEqual(ids("   sql, empty!"), ["DAT-01"]);
  assert.deepEqual(ids("HYBRID résumé"), ["RET-01"]);
  assert.deepEqual(ids("resume index"), ["RET-01"]);
  assert.deepEqual(ids("citati"), ["RET-01"]);
  assert.deepEqual(ids("SQL billing"), []);
  assert.deepEqual(ids("?!"), []);
});

test("technical terms distinguish punctuation and exclude citation URLs", () => {
  for (const term of ["git", "HTTP", "C++", "C++ client"]) assert.deepEqual(ids(term), ["ENG-01"]);
  assert.deepEqual(ids("C#"), []);
  assert.deepEqual(ids("RAG"), ["RET-01"]);
  assert.deepEqual(ids("retrieval-augmented generation"), ["RET-01"]);
});
test("search indexes the rendered lesson body and ignores link targets", () => {
  const search = createSearch([{...lessons[0], sections: [{
    title: "Scenario", html: '<p>Ask <strong>Noor</strong> about <a href="https://demo.invalid">paging</a>.</p>',
  }]}], []);
  assert.equal(search("Noor paging")[0].id, "DAT-01");
  assert.equal(search("invalid").length, 0);
});

test("a quiz tab retains updates made while reviewing another lesson", t => {
  const items = mockStorage(t);
  const reader = createStudy(lessons);
  const quiz = createStudy(lessons);
  reader.toggleSaved("DAT-01");
  quiz.restore([...items.values()][0]);
  quiz.recordScore("ENG-01", 2);
  const result = createStudy(lessons);
  assert.equal(result.saved.has("DAT-01"), true);
  assert.equal(result.scores.get("ENG-01"), 2);
});
