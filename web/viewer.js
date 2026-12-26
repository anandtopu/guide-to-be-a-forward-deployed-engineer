// Show a diagram on the whole screen, with zoom, instead of leaving the lesson.
import { icon } from "./ui.js";

const STEPS = [.5, .75, 1, 1.25, 1.5, 2, 2.5, 3, 4];

export function setupViewer() {
  const dialog = document.querySelector("#viewer");
  dialog.innerHTML = `<div class="viewer-bar">
    <button type="button" class="square" data-zoom="out" aria-label="Zoom out">${icon("Minus", 20)}</button>
    <output aria-live="polite"></output>
    <button type="button" class="square" data-zoom="in" aria-label="Zoom in">${icon("Plus", 20)}</button>
    <button type="button" class="viewer-fit" data-zoom="fit">Fit</button>
    <a target="_blank" rel="noopener">New tab ${icon("ArrowUpRight", 15)}</a>
    <button type="button" class="square" data-zoom="close" aria-label="Close diagram">${icon("X", 22)}</button>
  </div><div class="viewer-page" tabindex="0" role="group" aria-label="Enlarged diagram. Scroll to see all of it."><img alt=""></div>`;
  const page = dialog.querySelector(".viewer-page");
  const image = dialog.querySelector("img");
  let width = 0, height = 0, scale = 1;

  // Keep the point in the middle of the view in place while the size changes.
  function zoom(next) {
    next = Math.min(STEPS.at(-1), Math.max(STEPS[0], next));
    const x = (page.scrollLeft + page.clientWidth / 2) / page.scrollWidth;
    const y = (page.scrollTop + page.clientHeight / 2) / page.scrollHeight;
    scale = next;
    image.style.width = Math.round(width * scale) + "px";
    page.scrollLeft = x * page.scrollWidth - page.clientWidth / 2;
    page.scrollTop = y * page.scrollHeight - page.clientHeight / 2;
    dialog.querySelector("output").textContent = Math.round(scale * 100) + "%";
    dialog.querySelector('[data-zoom="out"]').disabled = scale <= STEPS[0];
    dialog.querySelector('[data-zoom="in"]').disabled = scale >= STEPS.at(-1);
  }
  const larger = () => zoom(STEPS.find(step => step > scale + .01) ?? scale);
  const smaller = () => zoom(STEPS.findLast(step => step < scale - .01) ?? scale);
  const fit = () => zoom(Math.min((page.clientWidth - 24) / width, (page.clientHeight - 24) / height, 2.5));
  // Start at a readable size. A tall diagram fills the width and scrolls down.
  const start = () => {
    const across = (page.clientWidth - 24) / width;
    zoom(Math.min(across, Math.max(1.25, Math.min((page.clientHeight - 24) / height, 2.5))));
    page.scrollTo(Math.max(0, (page.scrollWidth - page.clientWidth) / 2), 0);
  };

  document.addEventListener("click", event => {
    const link = event.target.closest?.("a.diagram");
    if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const shown = link.querySelector("img");
    if (!shown.naturalWidth) return; // Not loaded, so let the browser open the file.
    event.preventDefault();
    width = shown.naturalWidth;
    height = shown.naturalHeight;
    image.src = shown.currentSrc;
    image.alt = shown.alt;
    dialog.querySelector("a").href = shown.currentSrc;
    dialog.showModal();
    start();
    page.focus();
  });
  dialog.addEventListener("click", event => {
    const action = event.target.closest("[data-zoom]")?.dataset.zoom;
    if (action === "in") larger();
    else if (action === "out") smaller();
    else if (action === "fit") fit();
    else if (action === "close" || event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "+" || event.key === "=") larger();
    else if (event.key === "-") smaller();
    else if (event.key === "0") fit();
    else return;
    event.preventDefault();
  });
  page.addEventListener("wheel", event => {
    if (!event.ctrlKey) return;
    event.preventDefault();
    zoom(scale * (event.deltaY < 0 ? 1.1 : 1 / 1.1));
  }, { passive: false });
  // Drag with a mouse to move around. A finger already scrolls the page area.
  page.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" || event.button) return;
    const from = { x: event.clientX + page.scrollLeft, y: event.clientY + page.scrollTop };
    page.setPointerCapture(event.pointerId);
    const move = e => { page.scrollLeft = from.x - e.clientX; page.scrollTop = from.y - e.clientY; };
    page.addEventListener("pointermove", move);
    page.addEventListener("lostpointercapture", () => page.removeEventListener("pointermove", move), { once: true });
  });
}
