// Arrange a flowchart or state diagram as an indented outline for a narrow
// screen. The main path runs straight down, exits are indented, and arrows that
// return or join run along the right edge. It fits any width a label can wrap to.
const INDENT = 28, STEM = 14, LANE = 13, GAP = 14, EDGE = 6;

export function arrangeOutline(graph, size, { wrap, nodeSize, labelSize }) {
  const ids = [...graph.nodes.keys()];
  const order = new Map(ids.map((id, i) => [id, i]));
  const { parents, extra } = spanningTree(ids, graph.edges);
  const children = new Map(ids.map(id => [id, []]));
  for (const [child, edge] of parents) children.get(edge.source).push({ child, edge });
  for (const list of children.values()) {
    // Short exits come first, so the path that continues has no long gap in it.
    const leaf = ({ child }) => !children.get(child).length;
    list.sort((a, b) => leaf(b) - leaf(a) || order.get(a.child) - order.get(b.child));
  }

  const joined = new Set(extra.map(edge => edge.target)).size;
  const lanes = joined * LANE + (joined ? 18 : 0);
  const right = size.width - EDGE - lanes;
  const boxes = new Map(), edges = [], returns = [];
  let y = EDGE;

  const place = (id, x) => {
    const node = graph.nodes.get(id);
    const label = wrap(node.label, right - x - (node.shape === "hexagon" ? 44 : 30));
    const box = { ...node, id, label, x, y, ...nodeSize(id, label, node.shape) };
    boxes.set(id, box);
    y += box.height;

    for (const edge of extra.filter(edge => edge.source === id && edge.label)) {
      const label = wrap(edge.label, right - x - 60, 14, 400);
      const pill = labelSize(label);
      const start = Math.max(x + STEM + 26, Math.min(x + box.width - 16, right - pill.width));
      y += 10;
      returns.push({ edge: { ...edge, label }, x: start, y: y + pill.height / 2, pill });
      y += pill.height;
    }

    const list = children.get(id);
    const onward = list.filter(({ child }) => children.get(child).length);
    list.forEach(({ child, edge }, i) => {
      // The only path that continues stays in line with its parent.
      const straight = i === list.length - 1 && (list.length === 1 || onward.length === 1);
      const left = straight ? x : x + INDENT;
      const stem = { x: x + STEM, y: bottomAt(box) };
      const label = edge.label && wrap(edge.label, right - left - 24, 14, 400);
      const points = [stem];
      let labelPosition;
      if (label) {
        const pill = labelSize(label);
        y += i ? GAP : 10;
        const row = y + pill.height / 2;
        labelPosition = { x: Math.max(3, left - 2) + pill.width / 2, y: row };
        if (!straight) points.push({ x: stem.x, y: row }, { x: left + STEM, y: row });
        y += pill.height + 18;
      } else y += straight ? 28 : GAP;
      place(child, left);
      const target = boxes.get(child);
      if (straight || label) points.push({ x: left + STEM, y: topAt(target) });
      else {
        const middle = target.y + target.height / 2;
        points.push({ x: stem.x, y: middle }, { x: left, y: middle });
      }
      edges.push({ ...edge, label, points, labelPosition });
    });
  };
  const roots = ids.filter(id => !parents.has(id));
  roots.forEach((id, i) => { if (i) y += 24; place(id, EDGE); });

  // Arrows that end at the same box share one line on the right edge.
  for (const edge of extra.filter(edge => !edge.label)) returns.push({ edge });
  const ports = new Map(ids.map(id => [id, []]));
  const targets = [...new Set(returns.map(item => item.edge.target))]
    .map(id => ({ id, items: returns.filter(item => item.edge.target === id) }));
  for (const target of targets) ports.get(target.id).push(target);
  for (const item of returns) if (!item.pill) ports.get(item.edge.source).push(item);
  for (const [id, list] of ports) {
    const box = boxes.get(id);
    list.forEach((item, i) => {
      const at = box.y + box.height * (i + 1) / (list.length + 1);
      item.port = { x: rightAt(box, at), y: at };
    });
  }
  const widest = Math.max(...[...boxes.values()].map(box => box.x + box.width),
    ...edges.filter(edge => edge.label).map(edge => edge.labelPosition.x + labelSize(edge.label).width / 2),
    ...returns.filter(item => item.pill).map(item => item.x - 10 + item.pill.width));
  const used = [];
  for (const target of targets) {
    const ends = [target.port.y, ...target.items.map(item => item.pill ? item.y : item.port.y)];
    target.top = Math.min(...ends);
    target.bottom = Math.max(...ends);
  }
  targets.sort((a, b) => (a.bottom - a.top) - (b.bottom - b.top));
  for (const { top, bottom, port, items } of targets) {
    let lane = used.findIndex(list => list.every(([a, b]) => bottom + 6 < a || top - 6 > b));
    if (lane < 0) lane = used.push([]) - 1;
    used[lane].push([top, bottom]);
    const x = widest + 20 + lane * LANE;
    for (const item of items) {
      const box = boxes.get(item.edge.source);
      const start = item.pill
        ? [{ x: item.x, y: box.y + box.height }, { x: item.x, y: item.y }, { x, y: item.y }]
        : [item.port, { x, y: item.port.y }];
      edges.push({ ...item.edge, points: [...start, { x, y: port.y }, port],
        labelPosition: item.pill && { x: item.x - 10 + item.pill.width / 2, y: item.y } });
    }
  }
  return {
    width: Math.ceil(widest + (used.length ? used.length * LANE + 13 : EDGE)), height: Math.ceil(y + EDGE),
    nodes: [...boxes.values()], edges, groups: [], extra: extra.length,
  };
}

// Give each box one parent: the one furthest from the start. Loops and further
// parents are returned separately.
function spanningTree(ids, all) {
  const out = new Map(ids.map(id => [id, []]));
  for (const edge of all) out.get(edge.source).push(edge);
  const back = new Set(), state = new Map(), sorted = [];
  const visit = id => {
    state.set(id, "open");
    for (const edge of out.get(id)) {
      if (state.get(edge.target) === "open") back.add(edge);
      else if (!state.has(edge.target)) visit(edge.target);
    }
    state.set(id, "done");
    sorted.unshift(id);
  };
  const entered = new Set(all.map(edge => edge.target));
  for (const id of [...ids.filter(id => !entered.has(id)), ...ids]) if (!state.has(id)) visit(id);
  const depth = new Map(ids.map(id => [id, 0])), parents = new Map();
  for (const id of sorted) {
    for (const edge of out.get(id)) {
      if (back.has(edge) || (parents.has(edge.target) && depth.get(id) + 1 <= depth.get(edge.target))) continue;
      depth.set(edge.target, depth.get(id) + 1);
      parents.set(edge.target, edge);
    }
  }
  return { parents, extra: all.filter(edge => parents.get(edge.target) !== edge) };
}

// A six-sided box slopes near its corners, so an arrow has to meet the slope.
const slope = box => box.shape === "hexagon" ? box.height / 4 : 0;
const drop = box => slope(box) > STEM ? box.height / 2 * (1 - STEM / slope(box)) : 0;
const bottomAt = box => box.y + box.height - drop(box);
const topAt = box => box.y + drop(box);
const rightAt = (box, y) => box.x + box.width - slope(box) * Math.abs(y - box.y - box.height / 2) / (box.height / 2);
