import test from "node:test";
import assert from "node:assert/strict";
import { createLoader } from "./content.js";
import { createSearch, searchWords } from "./study.js";

const reply = (body, status = 200) => ({ ok: status === 200, status, json: async () => body });

test("each page is requested once and carries the build version", async () => {
  const urls = [];
  const load = createLoader("abc123", async url => { urls.push(url); return reply(["text"]); });
  const [first, second] = await Promise.all([load("lessons/DSC-01"), load("lessons/DSC-01")]);
  assert.equal(first, second);
  assert.deepEqual(urls, ["./content/lessons/DSC-01.json?v=abc123"]);
});

test("a failed request is reported and the next visit tries again", async () => {
  let calls = 0;
  const load = createLoader("v", async () => (++calls === 1 ? reply(null, 404) : reply("ready")));
  await assert.rejects(load("glossary"), /glossary returned 404/);
  assert.equal(await load("glossary"), "ready");
  assert.equal(calls, 2);
});

test("a lost connection can also be retried", async () => {
  let calls = 0;
  const load = createLoader("v", async () => { if (++calls === 1) throw new TypeError("offline"); return reply(1); });
  await assert.rejects(load("plans"), /offline/);
  assert.equal(await load("plans"), 1);
});

test("searching the word list gives the same results as searching the full text", () => {
  const sections = [{ title: "Scenario", html: '<p>A C++ client retries a <b>résumé</b> upload. <a href="https://demo.invalid">Retry</a> twice.</p>' }];
  const lesson = { id: "DAT-01", topic: "DAT", title: "Joins", goal: "Keep empty accounts" };
  const full = createSearch([{ ...lesson, sections }], []);
  const short = createSearch([{ ...lesson, body: searchWords(sections) }], []);
  for (const query of ["c++ client", "resume", "retri", "retry upload", "scenario", "invalid", "missing", "joins"]) {
    assert.deepEqual(short(query).map(l => l.id), full(query).map(l => l.id), query);
  }
  assert.equal(searchWords(sections).split(" ").filter(w => w === "retry").length, 1);
});
