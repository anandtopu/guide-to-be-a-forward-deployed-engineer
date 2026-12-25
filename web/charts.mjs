import { renderMermaidSVG } from "beautiful-mermaid";

// beautiful-mermaid 1.1.3 draws Mermaid's lost messages (-x and --x) as
// successful deliveries. Match messages in order so repeated labels are safe.
function markLostMessages(source, svg) {
  const arrows = Array.from(source.matchAll(/^\s*\S+?\s*--?(>>?|\)|x)\s*\S+?\s*:/gm), m => m[1]);
  if (!arrows.includes("x")) return svg;
  const marker = `<marker id="seq-cross" markerWidth="12" markerHeight="12" refX="6" refY="6">
    <path d="M2 2L10 10M2 10L10 2" stroke="var(--_arrow)" stroke-width="2" />
  </marker>`;
  let index = 0;
  const result = svg.replace(/<g class="message"[^>]*>[\s\S]*?<\/g>/g, group => {
    if (arrows[index++] !== "x") return group;
    if (!group.includes("url(#seq-arrow)")) throw new Error("Expected a message arrow for a lost reply");
    return group.replace('data-arrow-head="filled"', 'data-arrow-head="cross"')
      .replace("url(#seq-arrow)", "url(#seq-cross)");
  });
  if (index !== arrows.length) throw new Error("Sequence message count differs from source");
  return result.replace("</defs>", marker + "\n</defs>");
}

export function renderChart(text) {
  let svg = renderMermaidSVG(text, {
    font: "Arial", fg: "#172d55", bg: "#f5f8ff", accent: "#245fe6",
    line: "#58729f", muted: "#344f79", surface: "#ffffff", border: "#728bb5", padding: 22,
  }).replace(/@import[^\n]+/g, "");
  if (/^\s*sequenceDiagram\b/.test(text)) {
    // Mask vertical lifelines where a long message crosses them.
    svg = svg.replace("</style>", `
      .message text { paint-order: stroke; stroke: var(--bg); stroke-width: 4px; }
    </style>`);
    svg = markLostMessages(text, svg);
  }
  if (/^\s*erDiagram\b/.test(text)) {
    // A relationship-only diagram leaves the fields out of view.
    svg = svg.replaceAll('fill="var(--_text-faint)" font-style="italic">(no attributes)</text>',
      'fill="var(--_text-muted)" font-style="italic">Fields omitted</text>');
  }
  return svg;
}
