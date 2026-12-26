export const storageKey = "fde-roadmap.study.v1";

export function createStudy(lessons) {
  const limits = new Map(lessons.map(lesson => [lesson.id, lesson.questions.length]));
  const validScore = (id, score) =>
    limits.has(id) && Number.isInteger(score) && score >= 0 && score <= limits.get(id);

  let storage, raw;
  try {
    storage = globalThis.localStorage;
    raw = storage?.getItem(storageKey);
  } catch {
    storage = undefined;
  }
  let persistent = Boolean(storage);
  let completed, saved, scores, recent;

  function restore(value) {
    let data;
    try {
      data = JSON.parse(value ?? "{}");
    } catch {
      // Ignore a damaged save without disabling future saves.
    }
    const known = ids => new Set(Array.isArray(ids) ? ids.filter(id => limits.has(id)) : []);
    completed = known(data?.completed);
    saved = known(data?.saved);
    scores = new Map(Object.entries(data?.scores ?? {}).filter(([id, n]) => validScore(id, n)));
    recent = [...known(data?.recent)];
  }
  restore(raw);

  function persist(clear = false) {
    if (!storage) return;
    try {
      if (clear) storage.removeItem(storageKey);
      else storage.setItem(storageKey, JSON.stringify({
        completed: [...completed], saved: [...saved], scores: Object.fromEntries(scores), recent,
      }));
      persistent = true;
    } catch {
      // A browser can allow reads but reject writes. Keep studying in memory.
      persistent = false;
    }
  }

  function toggle(set, id) {
    if (!limits.has(id)) return;
    if (!set.delete(id)) set.add(id);
    persist();
  }

  return {
    restore,
    get completed() { return completed; },
    get saved() { return saved; },
    get scores() { return scores; },
    get recent() { return recent; },
    get persistent() { return persistent; },
    toggleComplete(id) { toggle(completed, id); },
    toggleSaved(id) { toggle(saved, id); },
    recordScore(id, score) {
      if (!validScore(id, score) || score <= (scores.get(id) ?? -1)) return;
      scores.set(id, score);
      persist();
    },
    visit(id) {
      if (!limits.has(id) || recent[0] === id) return;
      recent = [id, ...recent.filter(previous => previous !== id)];
      persist();
    },
    reset() {
      completed.clear();
      saved.clear();
      scores.clear();
      recent = [];
      persist(true);
    },
  };
}

function words(text) {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .match(/[\p{L}\p{N}]+(?:\+\+|#)?/gu) ?? [];
}

// The site ships each lesson's distinct words instead of its full text.
export function searchWords(sections) {
  return [...new Set(words(plainText(sections)))].join(" ");
}

// Keep link labels. URLs would otherwise make every citation match HTTP.
function plainText(sections, body = "") {
  return [body, ...sections.flatMap(s => [s.title, s.markdown ?? s.html?.replace(/<[^>]*>/g, " ")])]
    .join(" ").replace(/https?:\/\/[^\s)]+/gi, " ");
}

export function createSearch(lessons, topics) {
  const names = new Map(topics.map(topic => [topic.id, topic.title]));
  const index = lessons.map(lesson => {
    const { id, title, topic, goal, sections = [], body = "" } = lesson;
    const text = plainText(sections, body);
    const alias = topic === "RET" ? "rag retrieval augmented generation" : "";
    const weights = new Map();
    function add(field, weight) {
      for (const word of words(field)) weights.set(word, weight);
    }
    add(text, 1);
    add(goal ?? "", 3);
    add([names.get(topic), alias].join(" "), 5);
    add(title, 8);
    add(id + " " + id.replace("-", ""), 10);
    return { lesson, weights, title: words(title).join(" ") };
  });

  return (query = "") => {
    if (!query.trim()) return lessons.slice();
    const terms = words(query);
    const code = terms.join("").toUpperCase();
    // Keep codes like INT and CAP-01 distinct from ordinary words in examples.
    if (names.has(code)) return lessons.filter(lesson => lesson.topic === code);
    if (/^[A-Z]{3}\d{2}$/.test(code) && names.has(code.slice(0, 3))) {
      return lessons.filter(lesson => lesson.id.replace("-", "") === code);
    }
    const phrase = terms.join(" ");
    const results = [];
    for (const { lesson, weights, title } of index) {
      let score = 0;
      for (const term of terms) {
        let weight = weights.get(term);
        if (!weight && term.length >= 4) {
          for (const [word, value] of weights) {
            if (word.startsWith(term)) weight = Math.max(weight ?? 0, value / 2);
          }
        }
        if (!weight) { score = 0; break; }
        score += weight;
      }
      if (score) results.push({ lesson, score: score + (title === phrase ? 20 : 0) });
    }
    // Stable sorting leaves equally relevant lessons in course order.
    return results.sort((a, b) => b.score - a.score).map(result => result.lesson);
  };
}
