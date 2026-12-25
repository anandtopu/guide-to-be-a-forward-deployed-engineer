import test from "node:test";
import assert from "node:assert/strict";
import { renderChart } from "./charts.mjs";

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
