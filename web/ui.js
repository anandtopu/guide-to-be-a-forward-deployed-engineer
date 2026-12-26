import {
  ArrowLeft, ArrowRight, ArrowUpRight, BookA, BookOpen, Bookmark, BookmarkCheck,
  Bot, BrainCircuit, BriefcaseBusiness, Building2, CalendarDays, ChartNoAxesColumn, Check,
  ChevronDown, ChevronRight, Circle, CircleCheck, ClipboardCheck, Clock3,
  CloudCog, CodeXml, Compass, Copy, Cpu, Database,
  Layers, LayoutGrid, List, ListChecks, Map, Menu, MessagesSquare, Minus, Moon, Network,
  PanelsTopLeft, Plus, Presentation, Scale, ScanSearch, Search, ShieldCheck, Sun, Target,
  Unplug, X,
} from "lucide";

const icons = {
  ArrowLeft, ArrowRight, ArrowUpRight, BookA, BookOpen, Bookmark, BookmarkCheck,
  Bot, BrainCircuit, BriefcaseBusiness, Building2, CalendarDays, ChartNoAxesColumn, Check,
  ChevronDown, ChevronRight, Circle, CircleCheck, ClipboardCheck, Clock3,
  CloudCog, CodeXml, Compass, Copy, Cpu, Database,
  Layers, LayoutGrid, List, ListChecks, Map, Menu, MessagesSquare, Minus, Moon, Network,
  PanelsTopLeft, Plus, Presentation, Scale, ScanSearch, Search, ShieldCheck, Sun, Target,
  Unplug, X,
};

export function icon(name, size = 18) {
  const shapes = icons[name].map(([tag, attrs]) => {
    const props = Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(" ");
    return `<${tag} ${props}/>`;
  });
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${shapes.join("")}</svg>`;
}

export const descriptions = {
  DSC: ["Compass", "blue", "Understand customer needs, map workflows and scope a pilot."],
  ENG: ["CodeXml", "purple", "Build, test and debug software with Git and Python."],
  DAT: ["Database", "teal", "Model business data, write SQL and keep pipelines reliable."],
  INT: ["Unplug", "orange", "Connect systems with APIs, webhooks and reliable retries."],
  APP: ["PanelsTopLeft", "pink", "Build accessible interfaces that handle real-world failures."],
  SYS: ["Network", "indigo", "Design services that scale and recover from outages."],
  SEC: ["ShieldCheck", "teal", "Protect customer data and control who can access it."],
  ENV: ["Building2", "orange", "Install, access and diagnose software inside a customer’s network."],
  REG: ["Scale", "purple", "Turn rules into controls, evidence and deadlines you can meet."],
  OPS: ["CloudCog", "blue", "Deploy, monitor and troubleshoot production systems."],
  AIM: ["BrainCircuit", "purple", "Choose a model, write prompts and manage AI costs."],
  RET: ["ScanSearch", "orange", "Find reliable sources and build permission-aware search."],
  AGT: ["Bot", "indigo", "Connect AI to tools with clear limits and approvals."],
  EVA: ["ClipboardCheck", "teal", "Measure quality and decide when a change is safe to ship."],
  SPC: ["Cpu", "purple", "Explore voice, vision, GPUs and disconnected devices."],
  FLD: ["Presentation", "orange", "Run pilots, manage incidents and present results to customers."],
  IVW: ["MessagesSquare", "blue", "Rehearse coding, design and customer interviews."],
  CAP: ["BriefcaseBusiness", "pink", "Build a working demo and defend your engineering choices."],
};

export const escape = value => String(value).replace(/[&<>"']/g, c => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
));

export function duration(items) {
  const minutes = items.reduce((sum, l) => sum + l.minutes, 0);
  if (minutes < 60) return minutes + " min";
  return Math.floor(minutes / 60) + "h" + (minutes % 60 ? ` ${minutes % 60}m` : "");
}

export function meter(n, total, label) {
  return `<progress value="${n}" max="${total}" aria-label="${escape(label)}"></progress>`;
}

export function badge(topic, size = 24) {
  return `<span class="topic-icon ${topic.color}">${icon(topic.icon, size)}</span>`;
}

export const levels = ["Basic", "Intermediate", "Advanced"];

export function levelTag(lesson) {
  return `<span class="level ${lesson.level.toLowerCase()}">${lesson.level}</span>`;
}

export function stats(items) {
  return `<span class="pair">${icon("BookOpen", 16)}${items.length} lessons</span>
    <span class="pair">${icon("Clock3", 16)}${duration(items)}</span>`;
}
