import test from "node:test";
import assert from "node:assert/strict";
import { renderChart, wrap, tangled, LABEL, SMALL_LABEL, COLUMN, PHONE } from "./charts.mjs";

test("lost replies are visibly distinct from successful deliveries", () => {
  const chart = renderChart(`sequenceDiagram
    A->>B: Create ticket
    B--xA: Reply lost
    A->>B: Retry
    B-->>A: Receipt`);
  assert.equal(chart.match(/url\(#seq-cross\)/g)?.length, 1);
  assert.equal(chart.match(/url\(#seq-arrow\)/g)?.length, 3);
  assert.doesNotMatch(chart, /@import/);
});

test("flowcharts render on the build machine without a font CDN", () => {
  const chart = renderChart("flowchart LR\n    A[Observe] --> B[Measure]");
  assert.match(chart, /<svg /);
  assert.match(chart, /Observe/);
  assert.match(chart, /Measure/);
  assert.doesNotMatch(chart, /fonts\.googleapis/);
});

const width = svg => +svg.match(/viewBox="0 0 ([.\d]+)/)[1];
const height = svg => +svg.match(/viewBox="0 0 [.\d]+ ([.\d]+)/)[1];
const textSizes = svg => [...svg.matchAll(/<text\b[^>]*font-size="([\d.]+)/g)].map(match => +match[1]);
const examples = {
  flowchart: `flowchart LR
    A[A request arrives from the customer portal] --> B{Is the account allowed to see it?}
    B -->|Yes| C[Read the record and check its version]
    B -->|No| D[Refuse and write an audit entry]
    C --> E[Send the reply with its source]
    E -->|Reader reports an error| A`,
  sequence: `sequenceDiagram
    participant C as Customer portal
    participant G as Gateway service
    participant Q as Durable queue
    participant W as Billing worker
    C->>G: Send the order with an idempotency key
    G->>Q: Store the message before replying
    G-->>C: Accepted for processing
    Q->>W: Deliver the message at least once
    Note over W: Checks the key first`,
  states: `stateDiagram-v2
    [*] --> Open
    Open --> Waiting: more information needed
    Waiting --> Open: customer replies
    Open --> Closed: repair confirmed by the site
    Closed --> Open: fault returns within a week
    Closed --> [*]`,
  chart: `xychart-beta
    title "Requests waiting at the end of each working day this week"
    x-axis ["Monday morning", "Tuesday morning", "Wednesday morning", "Thursday", "Friday"]
    y-axis "Requests" 0 --> 50
    line "Before the change" [40, 42, 45, 47, 50]
    line "After the change" [40, 30, 22, 12, 5]`,
};

for (const [kind, source] of Object.entries(examples)) {
  test(`a ${kind} keeps readable text and fits the column and a phone`, () => {
    for (const size of [COLUMN, PHONE]) {
      const svg = renderChart(source, size);
      assert.ok(width(svg) <= size.width * 1.05, `${width(svg)} is wider than ${size.width}`);
      assert.ok(Math.min(...textSizes(svg)) >= SMALL_LABEL);
      assert.ok(Math.max(...textSizes(svg)) >= LABEL);
    }
  });
}

test("every word of a wrapped label survives", () => {
  const words = "Reject the request and write an audit entry for the owner";
  const lines = wrap(words, 120).split("\n");
  assert.ok(lines.length > 2);
  assert.equal(lines.join(" "), words);
  assert.equal(wrap("maximum_retry_attempts", 90).replaceAll("\n", ""), "maximum_retry_attempts");
});

test("a long decision path becomes an outline on a phone", () => {
  const steps = [1, 2, 3, 4, 5].map(i => `    Q${i}{Does check number ${i} pass?} -->|No| X${i}[Stop with reason ${i}]
    Q${i} -->|Yes| ${i < 5 ? "Q" + (i + 1) : "Done[Accept the request]"}`).join("\n");
  const svg = renderChart("flowchart TD\n" + steps, PHONE);
  assert.ok(width(svg) <= PHONE.width);
  assert.ok(height(svg) > width(svg));
  assert.equal(svg.match(/class="edge" /g).length, 10);
});

test("arrows that share a line or run through a box are found", () => {
  const box = (id, x, y) => ({ id, x, y, width: 40, height: 20 });
  const nodes = [box("A", 0, 0), box("B", 0, 100), box("C", 100, 0), box("D", 100, 100), box("E", 200, 50)];
  const edge = (source, target, ...points) => ({ source, target, points: points.map(([x, y]) => ({ x, y })) });
  assert.deepEqual(tangled({ nodes, edges: [edge("A", "B", [20, 20], [20, 100]), edge("C", "D", [120, 20], [120, 100])] }), []);
  assert.equal(tangled({ nodes, edges: [edge("A", "B", [60, 20], [60, 100]), edge("C", "D", [60, 20], [60, 100])] }).length, 1);
  assert.equal(tangled({ nodes, edges: [edge("A", "D", [180, 60], [260, 60])] }).length, 1);
});

test("chart lines and axis names come from the source", () => {
  const svg = renderChart(examples.chart, PHONE);
  for (const name of ["Before the change", "After the change"]) assert.ok(svg.includes(name));
  assert.doesNotMatch(svg, /&quot;Monday|"Monday morning"</);
  // Straight segments only. A curve would draw values that are not in the data.
  assert.doesNotMatch(svg, /class="xychart-line xychart-color-\d"[^>]*d="[^"]*C|d="[^"]*C[^"]*" class="xychart-line /);
  assert.throws(() => renderChart(examples.chart.replace('"Before the change" ', "")), /Name every series/);
});
