// Draw a sequence diagram that fits a given width. Labels wrap between the
// lifelines they join, so the text keeps its size on a narrow screen.
export function drawSequence({ actors, messages, notes, blocks }, { width, phone }, tools) {
  const { palette, measure, wrap, write, LABEL, SMALL_LABEL } = tools;
  const edge = phone ? 6 : 18;
  const line = SMALL_LABEL * 1.3;
  const loop = phone ? 18 : 26;
  const index = new Map(actors.map((actor, i) => [actor.id, i]));
  const longest = text => Math.max(...text.split(/\s+/).map(word => measure(word, SMALL_LABEL, 400)));
  const length = text => Math.max(...text.split("\n").map(part => measure(part, SMALL_LABEL, 400)));

  // Name boxes share the width, and no box is narrower than its longest word.
  const nameSize = phone && actors.length > 4 ? SMALL_LABEL : LABEL;
  const share = Math.min(170, (width - 2 * edge) / actors.length - (phone ? 6 : 26));
  const boxes = actors.map(actor => {
    const padding = phone ? 5 : 14;
    const label = wrap(actor.label, share - 2 * padding, nameSize);
    const lines = label.split("\n");
    return { label, lines: lines.length, width: Math.max(phone ? 44 : 84, ...lines.map(l => measure(l, nameSize) + 2 * padding)) };
  });
  const boxHeight = Math.max(...boxes.map(box => box.lines)) * nameSize * 1.3 + (phone ? 14 : 20);

  // Each gap gets the room its longest word needs. Spare width goes to long labels.
  const least = [], ideal = [];
  for (let i = 0; i < actors.length - 1; i++) {
    least[i] = (boxes[i].width + boxes[i + 1].width) / 2 + (phone ? 6 : 26);
    ideal[i] = Math.max(least[i], phone ? 0 : 130);
  }
  const last = actors.length - 1;
  let tail = 0;
  for (const message of messages) {
    const [from, to] = [index.get(message.from), index.get(message.to)].sort((a, b) => a - b);
    if (from === to) {
      if (from === last && !phone) tail = Math.max(tail, Math.min(200, length(message.label)) + loop + 14 - boxes[last].width / 2);
      continue;
    }
    if (to - from === 1) least[from] = Math.max(least[from], longest(message.label) + (phone ? 8 : 14));
    for (let i = from; i < to; i++) ideal[i] = Math.max(ideal[i], (Math.min(230, length(message.label)) + 30) / (to - from));
  }
  least.push(0);
  ideal.push(tail);
  const sum = list => list.reduce((total, value) => total + value, 0);
  const room = width - 2 * edge - (boxes[0].width + boxes[last].width) / 2;
  const spare = sum(ideal.map((value, i) => Math.max(value, least[i]))) - sum(least);
  const stretch = spare > 0 ? Math.min(1, Math.max(0, (room - sum(least)) / spare)) : 0;
  const gaps = least.map((value, i) => value + stretch * (Math.max(ideal[i], value) - value));
  const x = [edge + boxes[0].width / 2];
  for (let i = 0; i < last; i++) x.push(x[i] + gaps[i]);
  const total = Math.max(phone ? width : 0, x[last] + boxes[last].width / 2 + gaps[last] + edge);
  if (phone || total < 300) { // Center a short diagram in the space it has.
    const shift = (total - edge - (x[last] + boxes[last].width / 2 + gaps[last])) / 2;
    x.forEach((_, i) => { x[i] += shift; });
  }

  const front = [], behind = [];
  const text = (label, cx, cy, size, { anchor = "middle", weight = 400, fill = palette.muted } = {}) =>
    write(label, cx, cy, size, `font-size="${size}" text-anchor="${anchor}" font-weight="${weight}" fill="${fill}"`);
  const top = edge;
  let y = top + boxHeight + 6;

  function addNote(note) {
    const at = note.actorIds.map(id => index.get(id)).sort((a, b) => a - b);
    const [left, right] = [x[at[0]], x[at.at(-1)]];
    const wide = at.length > 1 ? Math.max(right - left + 60, 150) : phone ? 190 : 260;
    const label = wrap(note.text, Math.min(wide, total - 2 * edge) - 20, SMALL_LABEL, 400);
    const w = length(label) + 20, h = label.split("\n").length * line + 14;
    let start = (left + right) / 2 - w / 2;
    if (note.position === "right" && left + 10 + w <= total - edge) start = left + 10;
    if (note.position === "left" && left - 10 - w >= edge) start = left - 10 - w;
    start = Math.min(Math.max(start, edge), total - edge - w);
    y += 8;
    front.push(`<g class="note"><rect x="${start}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fff6d8" stroke="#b08a2e" stroke-width="1.2"/>
      ${text(label, start + w / 2, y + h / 2, SMALL_LABEL, { fill: palette.fg })}</g>`);
    y += h + 8;
  }

  notes.filter(note => note.afterIndex < 0).forEach(addNote);
  const frames = blocks.map(block => ({ ...block, seen: [] }));
  messages.forEach((message, i) => {
    for (const block of frames) {
      const at = block.startIndex === i ? { name: block.type, label: block.label }
        : block.dividers.find(divider => divider.index === i);
      if (!at) continue;
      y += 8;
      const label = wrap([at.name, at.label && `[${at.label}]`].filter(Boolean).join(" "), total - 4 * edge - 16, SMALL_LABEL, 600);
      block.seen.push({ y, label });
      y += label.split("\n").length * line + 6;
    }
    const [a, b] = [x[index.get(message.from)], x[index.get(message.to)]];
    const dash = message.lineStyle === "dashed" ? ' stroke-dasharray="6 4"' : "";
    const marker = message.lost ? "seq-cross" : message.arrowHead === "filled" ? "seq-arrow" : "seq-arrow-open";
    const stroke = `fill="none" stroke="${palette.line}" stroke-width="1.6"${dash} marker-end="url(#${marker})"`;
    if (a === b) {
      const rightRoom = total - edge - a, leftRoom = a - edge;
      const side = rightRoom >= Math.min(leftRoom, length(message.label) + loop + 8) ? 1 : -1;
      const label = wrap(message.label, Math.min(phone ? 170 : 240, (side > 0 ? rightRoom : leftRoom) - loop - 7), SMALL_LABEL, 400);
      const height = Math.max(24, label.split("\n").length * line);
      y += 10;
      const middle = y + height / 2, out = a + side * loop;
      front.push(`<g class="message"><polyline points="${a},${middle - 11} ${out},${middle - 11} ${out},${middle + 11} ${a},${middle + 11}" ${stroke}/>
        ${text(label, out + side * 7, middle, SMALL_LABEL, { anchor: side > 0 ? "start" : "end" })}</g>`);
      y += height + 8;
    } else {
      const label = wrap(message.label, Math.abs(b - a) - (phone ? 6 : 14), SMALL_LABEL, 400);
      const height = label.split("\n").length * line;
      y += 9;
      front.push(`<g class="message">${text(label, (a + b) / 2, y + height / 2, SMALL_LABEL)}
        <line x1="${a}" y1="${y + height + 6}" x2="${b}" y2="${y + height + 6}" ${stroke}/></g>`);
      y += height + 14;
    }
    notes.filter(note => note.afterIndex === i).forEach(addNote);
    for (const block of frames.filter(frame => frame.endIndex === i)) {
      y += 6;
      const first = block.seen[0].y, w = total - edge;
      behind.push(`<rect x="${edge / 2}" y="${first}" width="${w}" height="${y - first}" rx="4" fill="none" stroke="${palette.border}" stroke-width="1.2"/>`);
      block.seen.forEach((part, n) => {
        if (n) behind.push(`<line x1="${edge / 2}" y1="${part.y}" x2="${edge / 2 + w}" y2="${part.y}" stroke="${palette.border}" stroke-width="1.2" stroke-dasharray="6 4"/>`);
        front.push(text(part.label, edge / 2 + 8, part.y + 4 + part.label.split("\n").length * line / 2, SMALL_LABEL, { anchor: "start", weight: 600 }));
      });
      y += 6;
    }
  });

  // Repeat the names below a long diagram, so nobody has to scroll back up.
  const bottom = y + 10;
  const repeat = bottom > 620;
  const height = bottom + (repeat ? boxHeight : 0) + edge;
  const names = (at, name) => boxes.map((box, i) => `<g class="${name}"><rect x="${x[i] - box.width / 2}" y="${at}" width="${box.width}" height="${boxHeight}"
    rx="${actors[i].type === "actor" ? boxHeight / 2 : 5}" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1.4"/>
    ${text(box.label, x[i], at + boxHeight / 2, nameSize, { weight: 500, fill: palette.fg })}</g>`).join("\n");
  const lifelines = x.map(at => `<line class="lifeline" x1="${at}" y1="${top + boxHeight}" x2="${at}" y2="${bottom}" stroke="${palette.border}" stroke-width="1" stroke-dasharray="5 5"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${height}" width="${total}" height="${height}" style="background:${palette.bg}">
<style>text { font-family: Arial, Helvetica, sans-serif } .message text { paint-order: stroke; stroke: ${palette.bg}; stroke-width: 5px; stroke-linejoin: round }</style>
<defs>
  <marker id="seq-arrow" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="9" refX="10" refY="4.5" orient="auto"><path d="M0 0L11 4.5L0 9Z" fill="${palette.accent}"/></marker>
  <marker id="seq-arrow-open" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="10" refX="10" refY="5" orient="auto"><path d="M1 1L10 5L1 9" fill="none" stroke="${palette.accent}" stroke-width="1.6"/></marker>
  <marker id="seq-cross" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" refX="14" refY="8"><path d="M2 2L14 14M2 14L14 2" stroke="#c0342b" stroke-width="2.4"/></marker>
</defs>
${behind.join("\n")}
${lifelines.join("\n")}
${front.join("\n")}
${names(top, "actor")}
${repeat ? names(bottom, "actor") : ""}
</svg>`;
}
