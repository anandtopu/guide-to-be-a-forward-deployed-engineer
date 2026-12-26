// Draw the Mermaid diagrams at a size people can read. Every diagram is drawn
// twice: once for the reading column and once, narrower, for a phone.
import { registerHooks } from "node:module";
import { drawSequence } from "./sequence.mjs";
import { arrangeOutline } from "./outline.mjs";

// beautiful-mermaid 1.1.3 fixes its text sizes and spacing inside the module.
// Export those settings, and its parsers, so that labels can be larger.
const internals = ["FONT_SIZES", "NODE_PADDING", "STROKE_WIDTHS", "ARROW_HEAD", "XY", "CHART_FONT", "ER",
  "parseSequenceDiagram", "parseXYChart", "layoutGraphSync", "layoutXYChart", "renderSvg",
  "renderXYChartSvg", "renderMultilineText", "measureTextWidth", "measureMultilineText", "estimateNodeSize", "buildColors", "decodeXML"];
const changes = [
  // Entity tables can be stacked, and their fields use the small label size.
  ['"elk.direction": "RIGHT",', '"elk.direction": ER.direction,'],
  ["attrSize: 11,", "attrSize: 14,"],
  // Keep the author's order, so a state diagram with a loop still begins at its start.
  ['"elk.layered.wrapping.strategy": "OFF",', '"elk.layered.cycleBreaking.strategy": "MODEL_ORDER",'],
  // The library guesses that 1, t and f are as thin as i, so some text was wider than its box.
  ["if (NARROW_CHARS.has(char)) return 0.4;", 'if (NARROW_CHARS.has(char)) return char === "1" ? 1.03 : "ilj|\'".includes(char) ? 0.41 : 0.52;'],
  // A curve between points shows values nobody measured, even negative ones.
  ["const d = smoothCurvePath(line.points);", 'const d = "M" + line.points.map((p) => p.x + "," + p.y).join("L");'],
  // Joining arrows into one line is tidy, but it can also join unrelated arrows.
  ["elkToPositioned(result, graph, DEFAULTS2.mergeEdges)", "elkToPositioned(result, graph, options.mergeEdges ?? true)"],
];
registerHooks({
  load(url, context, next) {
    const module = next(url, context);
    if (!url.endsWith("/beautiful-mermaid/dist/index.js")) return module;
    let source = String(module.source);
    for (const [before, after] of changes) {
      if (source.split(before).length !== 2) throw new Error("beautiful-mermaid no longer contains: " + before);
      source = source.replace(before, after);
    }
    return { ...module, source: source + `\nexport { ${internals.join(", ")} };\n` };
  },
});
const mermaid = await import("beautiful-mermaid");
const { FONT_SIZES, XY, CHART_FONT, measureTextWidth } = mermaid;

export const LABEL = 16;       // text in boxes
export const SMALL_LABEL = 14; // text on arrows, in notes and on chart axes
export const COLUMN = { width: 700, tightest: 110 };
export const PHONE = { width: 360, tightest: 84, phone: true };

Object.assign(FONT_SIZES, { nodeLabel: LABEL, edgeLabel: SMALL_LABEL, groupHeader: SMALL_LABEL });
Object.assign(mermaid.STROKE_WIDTHS, { outerBox: 1.4, innerBox: 1.1, connector: 1.6 });
Object.assign(mermaid.ARROW_HEAD, { width: 10, height: 7 });
Object.assign(mermaid.NODE_PADDING, { horizontal: 14, vertical: 9 });
Object.assign(mermaid.ER, { rowHeight: 27, headerHeight: 40, attrFontSize: SMALL_LABEL, padding: 16, layerSpacing: 45 });

const palette = {
  font: "Arial", fg: "#172d55", bg: "#f5f8ff", accent: "#245fe6",
  line: "#4a6592", muted: "#2b456f", surface: "#ffffff", border: "#5f7ba8",
};

const plain = text => text.replace(/<\/?\w+\s*>/g, "");
const measure = (text, size, weight = 500) => measureTextWidth(plain(text), size, weight);

// Break a label into lines no wider than the limit, then even the lines out.
export function wrap(text, limit, size = LABEL, weight = 500) {
  const fill = width => text.split("\n").flatMap(part => {
    const words = part.split(/\s+/).flatMap(word =>
      measure(word, size, weight) > limit ? word.split(/(?<=[/_.:=-])(?=\w)/).map((piece, i) => (i ? "\u0000" : "") + piece) : [word]);
    const lines = [];
    for (const word of words) {
      const joined = !lines.length ? word : lines.at(-1) + (word.startsWith("\u0000") ? "" : " ") + word.replace("\u0000", "");
      if (lines.length && measure(joined, size, weight) <= width) lines[lines.length - 1] = joined;
      else lines.push(word.replace("\u0000", ""));
    }
    return lines;
  });
  const count = fill(limit).length;
  let low = 0, high = limit;
  while (high - low > 4) {
    const middle = (low + high) / 2;
    if (fill(middle).length > count) low = middle; else high = middle;
  }
  return fill(high).join("\n");
}

// Draw one direction, starting with long lines, until the diagram fits the width.
function fit(text, direction, size) {
  let best;
  for (const limit of [240, 200, 170, 145, 125, 110, 96, 84, 74]) {
    if (limit < size.tightest) break;
    const graph = mermaid.parseMermaid(text);
    graph.direction = direction;
    for (const node of graph.nodes.values()) {
      // A square on its corner wastes height. Six sides hold a question in far less.
      if (node.shape === "diamond") node.shape = "hexagon";
      node.label = wrap(node.label, limit);
    }
    for (const edge of graph.edges) if (edge.label) edge.label = wrap(edge.label, Math.min(170, limit * .9), SMALL_LABEL, 400);
    let layout;
    try {
      const spacing = { padding: size.phone ? 6 : 20, nodeSpacing: size.phone ? 12 : 26, layerSpacing: size.phone ? 30 : 40 };
      layout = mermaid.layoutGraphSync(graph, spacing);
      if (tangled(layout).length) layout = mermaid.layoutGraphSync(graph, { ...spacing, layerSpacing: 46, mergeEdges: false });
      if (tangled(layout).length) continue;
    } catch (error) {
      // The layout engine rejects a few exact sizes. Another line length avoids them.
      if (/Invalid hitboxes/.test(error)) continue;
      throw error;
    }
    if (!best || layout.width < best.width) best = layout;
    if (layout.width <= size.width) break;
  }
  return best;
}

// List the places where a reader could follow the wrong arrow: two unrelated
// arrows on one line, or an arrow that runs through a box.
export function tangled({ nodes, edges }) {
  const problems = [];
  const lines = edges.map(edge => edge.points.slice(1).map((end, i) => {
    const start = edge.points[i];
    const [left, right] = [start.x, end.x].sort((a, b) => a - b), [top, bottom] = [start.y, end.y].sort((a, b) => a - b);
    return { left, right, top, bottom };
  }));
  edges.forEach((edge, i) => {
    const name = edge.source + " to " + edge.target;
    for (const box of nodes) {
      if (box.id === edge.source || box.id === edge.target) continue;
      if (lines[i].some(l => l.right > box.x + 2 && l.left < box.x + box.width - 2 && l.bottom > box.y + 2 && l.top < box.y + box.height - 2)) {
        problems.push(name + " runs through " + box.id);
      }
    }
    edges.slice(i + 1).forEach((other, j) => {
      if (edge.source === other.source || edge.target === other.target) return;
      const shared = lines[i].some(a => lines[i + 1 + j].some(b => {
        const width = Math.min(a.right, b.right) - Math.max(a.left, b.left), height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        return (width > 6 && height > -3 && height < 3) || (height > 6 && width > -3 && width < 3);
      }));
      if (shared) problems.push(name + " shares a line with " + other.source + " to " + other.target);
    });
  });
  return problems;
}

function drawGraph(text, size) {
  const authored = mermaid.parseMermaid(text).direction;
  const across = authored === "LR" || authored === "RL";
  let layout = fit(text, authored, size);
  // Keep the author's direction while it fits. On a phone, prefer the shorter drawing.
  if (!layout || layout.width > size.width || (size.phone && across)) {
    const turned = fit(text, across ? "TD" : "LR", size);
    const cost = ({ width, height }) => Math.max(0, width - size.width) * 20 + height;
    if (!layout || (turned && cost(turned) < cost(layout))) layout = turned;
  }
  if (!layout) throw new Error("No clear layout found. Split this diagram or remove an arrow:\n" + text);
  // Boxes side by side need more room than a phone has. An outline always fits.
  if (size.phone && layout.width > size.width + 12 && !layout.groups.length) {
    const graph = mermaid.parseMermaid(text);
    for (const node of graph.nodes.values()) if (node.shape === "diamond") node.shape = "hexagon";
    const outline = arrangeOutline(graph, size, {
      wrap, nodeSize: mermaid.estimateNodeSize, labelSize: label => {
        const { width, height } = mermaid.measureMultilineText(label, SMALL_LABEL, 400);
        return { width: width + 16, height: height + 16 };
      },
    });
    // Keep a drawing that is only a little too wide when the outline would be far longer.
    const close = layout.width < size.width * 1.16 && outline.height > layout.height * 1.5;
    if (outline.width < layout.width && !close && !tangled(outline).length) layout = outline;
  }
  return mermaid.renderSvg(layout, mermaid.buildColors(palette), palette.font);
}

const chartDefaults = { ...XY };
function drawXYChart(lines, size) {
  // The library names every series "Line 1" or "Bar 1". Read the real names.
  const names = [];
  const chart = mermaid.parseXYChart(lines.map(line =>
    line.replace(/^(bar|line)\s+(?:"([^"]+)"\s*)?(?=\[)/, (_, type, name) => { names.push(name); return type + " "; })));
  // The library also keeps the quotation marks around the names on the axis.
  chart.xAxis.categories = chart.xAxis.categories?.map(name => name.replace(/^"(.*)"$/, "$1"));
  if (names.length > 1 && names.some(name => !name)) throw new Error("Name every series in the chart: " + chart.title);
  Object.assign(XY, chartDefaults, { axisLabelFontSize: SMALL_LABEL, legendFontSize: SMALL_LABEL }, size.phone
    ? { padding: 10, plotHeight: 270, yLabelWidth: 22, yLabelGap: 9, axisTitlePad: 24, legendItemGap: 12 } : {});
  Object.assign(CHART_FONT, { titleSize: size.phone ? 16 : 18, axisTitleSize: SMALL_LABEL + (size.phone ? 0 : 1) });
  XY.titleFontSize = CHART_FONT.titleSize;
  const title = chart.title && wrap(chart.title, size.width - 40, CHART_FONT.titleSize, 600).split("\n");
  if (title) XY.titleHeight = 24 + title.length * CHART_FONT.titleSize * 1.3;
  const keys = legendRows(names, size.width - 2 * XY.padding);
  XY.legendHeight = 6 + keys.length * 24;
  XY.plotWidth = Math.floor(chartDefaults.plotWidth - (mermaid.layoutXYChart(chart).width - size.width));
  const slot = XY.plotWidth / chart.series[0].data.length;
  const ticks = axisLabels(chart.xAxis.categories ?? [], slot);
  XY.xLabelHeight += ticks.height;
  const layout = mermaid.layoutXYChart(chart);
  layout.xAxis.ticks.forEach((tick, i) => { if (ticks.draw[i]) tick.label = "\u0001" + i; });
  const legendTop = XY.padding + (title ? XY.titleHeight : 0) + 12;
  keys.forEach((row, line) => {
    let x = (layout.width - row.width) / 2;
    for (const key of row.items) {
      Object.assign(layout.legend[key.index], { label: key.name, x, y: legendTop + line * 24 });
      x += key.width + XY.legendItemGap;
    }
  });
  let svg = mermaid.renderXYChartSvg(layout, mermaid.buildColors(palette), palette.font);
  svg = svg.replace(/<text x="([\d.]+)" y="([\d.]+)"([^>]*)>\u0001(\d+)<\/text>/g, (_, x, y, rest, i) => ticks.draw[i](+x, +y, rest));
  if (svg.includes("\u0001")) throw new Error("Axis label not drawn in the chart: " + chart.title);
  // Two blues are hard to tell apart, so the second series is orange.
  svg = svg.replace(/(--xychart-color-1:\s*)[^;]+/, "$1#c2550a");
  if (title?.length > 1) {
    svg = svg.replace(/(<text x="([\d.]+)"[^>]*class="xychart-title"[^>]*>)[^<]*/, (_, open, x) =>
      open + title.map((line, i) => `<tspan x="${x}" dy="${i ? 1.3 : 0}em">${escape(line)}</tspan>`).join(""));
  }
  return svg;
}
// Names that are wider than their place on the axis take two lines, or slant.
function axisLabels(names, slot) {
  const longest = lines => Math.max(...lines.map(line => measure(line, SMALL_LABEL, 400)));
  if (!names.length || longest(names) < slot - 6) return { height: 0, draw: [] };
  const wrapped = names.map(name => wrap(name, slot - 8, SMALL_LABEL, 400).split("\n"));
  if (longest(names.flatMap(name => name.split(" "))) < slot - 4) {
    return { height: (Math.max(...wrapped.map(lines => lines.length)) - 1) * 17, draw: wrapped.map(lines => (x, y, rest) =>
      `<text x="${x}" y="${y}"${rest}>${lines.map((line, i) => `<tspan x="${x}" dy="${i ? "1.2em" : 0}">${escape(line)}</tspan>`).join("")}</text>`) };
  }
  return { height: longest(names) * .72 - 10, draw: names.map(name => (x, y, rest) =>
    `<text x="${x + 5}" y="${y - 8}" transform="rotate(-45 ${x + 5} ${y - 8})"${rest.replace('text-anchor="middle"', 'text-anchor="end"')}>${escape(name)}</text>`) };
}
function legendRows(names, limit) {
  const rows = [];
  if (names.length < 2) return rows;
  names.forEach((name, index) => {
    const width = 20 + measure(name, SMALL_LABEL, 400);
    const row = rows.at(-1);
    if (row && row.width + 16 + width <= limit) { row.items.push({ name, index, width }); row.width += 16 + width; }
    else rows.push({ items: [{ name, index, width }], width });
  });
  return rows;
}
const escape = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function renderChart(source, size = COLUMN) {
  const text = mermaid.decodeXML(source);
  const lines = text.split("\n").map(line => line.trim()).filter(line => line && !line.startsWith("%%"));
  let svg;
  if (/^sequenceDiagram\b/.test(lines[0])) {
    // The parser forgets which messages are lost (-x and --x). Match them in order.
    const arrows = lines.map(line => line.match(/^\S+?\s*--?(>>?|\)|x)\s*[+-]?\S+?\s*:/)?.[1]).filter(Boolean);
    const diagram = mermaid.parseSequenceDiagram(lines);
    if (arrows.length !== diagram.messages.length) throw new Error("Sequence message count differs from source");
    diagram.messages.forEach((message, i) => { message.lost = arrows[i] === "x"; });
    svg = drawSequence(diagram, size, { palette, measure, wrap, write: mermaid.renderMultilineText, LABEL, SMALL_LABEL });
  }
  else if (/^xychart/.test(lines[0])) svg = drawXYChart(lines, size);
  else if (/^erDiagram\b/.test(lines[0])) {
    // Tables side by side need the full column, so stack them on a phone.
    const draw = direction => { mermaid.ER.direction = direction; return mermaid.renderMermaidSVG(text, palette); };
    const across = size.phone ? "" : draw("RIGHT");
    svg = (across && +across.match(/viewBox="0 0 ([.\d]+)/)[1] <= size.width ? across : draw("DOWN"))
      // A relationship-only diagram leaves the fields out of view.
      .replaceAll('fill="var(--_text-faint)" font-style="italic">(no attributes)</text>',
        'fill="var(--_text-muted)" font-style="italic">Fields omitted</text>');
  }
  else svg = drawGraph(text, size);
  return svg.replace(/@import[^\n]+/g, "");
}
