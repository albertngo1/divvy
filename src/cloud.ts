import * as d3 from "d3";
import type { Idea, Node } from "./types";
import { heatColor, heatRGB, scoreToHeat } from "./heat.ts";

export type DimPredicate = (d: Idea) => boolean;

export interface CloudHandlers {
  onHover: (d: Idea | null, clientY?: number) => void;
  onSelect: (d: Idea) => void;
  onReady?: () => void;
  onCursor?: (worldX: number, worldY: number) => void; // local cursor moved (world coords)
  onView?: (x: number, y: number, k: number) => void;  // pan/zoom transform changed (for parallax bg)
}

export interface CloudPeer { id: string; name: string; color: string; x: number; y: number; }

export interface CloudHandle {
  setDim: (pred: DimPredicate) => void;
  setVotes: (v: Record<string, number>) => void;
  setSeen: (seen: Set<string>) => void; // mark which bubbles this browser has opened
  setPeer: (p: CloudPeer) => void;   // upsert a remote cursor
  removePeer: (id: string) => void;  // peer left
  setPaused: (v: boolean) => void;   // freeze the render loop (e.g. while the PRD panel is open)
  zoomBy: (factor: number) => void;  // on-screen zoom buttons
  panBy: (dx: number, dy: number) => void; // on-screen pan buttons (screen px)
  resetView: () => void;             // fit the whole cloud back into view
  destroy: () => void;
}

// ---- color === "heat" (AI score + votes, votes weighted higher), spread by percentile
// rank so the whole ramp is always used: raw AI scores cluster high, ranking spreads them.
// The ramp itself (src/heat.ts) follows stellar temperature: ember → white → blue. ----
const heatBySlug = new Map<string, number>(); // rank fraction 0..1, filled by the live cloud's paint()
const heatOf = (d: Idea) => heatBySlug.get(d.slug) ?? scoreToHeat(d.score);
const colorOf = (d: Idea) => heatColor(heatOf(d));
const colorAlpha = (d: Idea, a: number) => heatColor(heatOf(d), a);

// galaxy keys are lowercase data; on the chart they read as proper names
const ACRONYMS: Record<string, string> = { ai: "AI", ml: "ML" };
function galaxyName(key: string): string {
  return key.split(" ").map((w) => ACRONYMS[w] || (w === "&" ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
}

function radiusFor(score: number, n: number): number {
  const s = Number.isFinite(score) ? score : 50;
  const base = 36 + (Math.max(0, Math.min(100, s)) / 100) * 58;
  const scale = Math.min(1, Math.sqrt(70 / Math.max(n || 1, 1)));
  return Math.max(15, base * scale);
}

// ---- canvas text: wrap a title to fit inside its circle, pick a font size. Mirrors the
// old SVG fitText but measures with the 2D context. Result cached on the node (keyed by r). ----
const BUBBLE_FONT = '600 %FSpx "Atkinson Hyperlegible Next", system-ui, -apple-system, sans-serif';
function fitLines(ctx: CanvasRenderingContext2D, d: Node): { lines: string[]; fs: number } {
  const r = d.r;
  const words = String(d.title).split(/\s+/);
  const maxLines = r < 46 ? 2 : r < 72 ? 3 : 4;
  const padW = r * 1.42;
  const padH = r * 1.32;
  let fs = Math.min(21, Math.max(9.5, r * 0.31));
  let lines: string[] = [];
  while (true) {
    ctx.font = BUBBLE_FONT.replace("%FS", fs.toFixed(1));
    lines = [];
    let cur = "";
    for (const w of words) {
      const trial = cur ? cur + " " + w : w;
      if (cur && ctx.measureText(trial).width > padW) { lines.push(cur); cur = w; }
      else cur = trial;
    }
    if (cur) lines.push(cur);
    const lineH = fs * 1.08;
    if ((lines.length <= maxLines && lines.length * lineH <= padH) || fs <= 8.5) {
      if (lines.length > maxLines) {
        const kept = lines.slice(0, maxLines);
        let last = kept[maxLines - 1];
        while (last.length > 1 && ctx.measureText(last + "…").width > padW) last = last.slice(0, -1);
        kept[maxLines - 1] = last + "…";
        lines = kept;
      }
      break;
    }
    fs -= 1;
  }
  return { lines, fs };
}

export function createCloud(canvasEl: HTMLCanvasElement, ideas: Idea[], handlers: CloudHandlers): CloudHandle {
  let width = window.innerWidth;
  let height = window.innerHeight;
  const ctx = canvasEl.getContext("2d")!;
  let dpr = Math.min(2, window.devicePixelRatio || 1);
  function sizeCanvas() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvasEl.width = Math.round(width * dpr);
    canvasEl.height = Math.round(height * dpr);
    canvasEl.style.width = width + "px";
    canvasEl.style.height = height + "px";
  }
  sizeCanvas();

  // seed a spread sunflower layout so the initial settle only refines spacing
  const nodes: Node[] = ideas.map((d, i) => {
    const angle = i * 2.3999632;
    const rr = 22 * Math.sqrt(i + 0.5);
    const r0 = radiusFor(d.score, ideas.length);
    return {
      ...d, r: r0, _baseR: r0, _ph: i * 1.7,
      x: width / 2 + rr * Math.cos(angle),
      y: height / 2 + rr * Math.sin(angle),
    };
  });

  // --- galaxies: cluster ideas by DOMAIN + genre. PRIORITY-ORDERED — an idea joins the
  // FIRST bucket (top to bottom) that any of its tags match, so a specific genre (deduction,
  // wordplay, audio) wins over the generic "party"/"game" catch-alls at the bottom. This
  // fractures the big themes into many small clusters instead of one 800-bubble blob.
  // Tune ORDER as the cloud grows; keep specific genres above generic catch-alls. ----
  const ORDER: [string, string[]][] = [
    ["deduction", ["social-deduction", "hidden-role", "traitor", "betrayal", "deduction", "impostor", "spy"]],
    ["bluffing & secrets", ["hidden-info", "hidden-information", "bluffing", "anonymity", "asymmetric", "secret", "tell", "poker"]],
    ["word play", ["wordgame", "word", "spelling", "anagram", "vocabulary", "typing", "letters", "lexicon", "language", "nlp", "writing"]],
    ["audio & voice", ["audio", "voice", "sound", "rhythm", "singing", "hearing", "music-game", "earwitness", "listening"]],
    ["motion & sensor", ["sensor", "spatial", "motion", "tilt", "accelerometer", "gesture", "gps", "geolocation", "ar"]],
    ["betting & bidding", ["betting", "auction", "bidding", "drafting", "wager", "prediction-market", "stakes", "gambling"]],
    ["drawing", ["drawing", "sketch", "doodle", "pictionary", "draw"]],
    ["co-op", ["cooperative", "coop", "co-op", "coordination", "convergence", "teamwork", "collaborative"]],
    ["roguelike & deck", ["roguelike", "deckbuilder", "arpg", "autobattler", "card-game", "deck"]],
    ["sim & tycoon", ["tycoon", "idle", "sim", "management-sim", "farm-sim", "cozy-sim", "pet-sim", "incremental", "city-builder", "colony"]],
    ["puzzle", ["puzzle", "physics-puzzle", "stealth-puzzle", "logic"]],
    ["adventure", ["survival", "survival-horror", "horror", "narrative", "detective", "story", "rpg", "crpg", "platformer", "exploration"]],
    ["security & privacy", ["security", "privacy", "forensics", "provenance", "anti-cheat", "adtech", "identification", "steganography"]],
    ["dev & ops", ["devtool", "devtools", "git", "ci", "docker", "kubernetes", "rust", "sql", "postgres", "homelab", "self-hosted", "observability", "cli", "code", "code-review", "ops-tool", "sysadmin", "logs", "telemetry"]],
    ["ai & ml", ["llm", "ml", "agents", "prompt", "computer-vision", "embeddings", "language-model", "turing-test"]],
    ["data viz", ["data-viz", "dataviz", "map", "timeline", "3d-viz", "gis", "dashboard", "choropleth", "osm", "visualization"]],
    ["science & nature", ["astronomy", "biology", "chemistry", "nature", "materials", "cellular-automata", "mycology", "geology", "radar", "sonar", "biometrics", "science", "physics"]],
    ["finance", ["finance", "economics", "economy", "markets", "budgeting", "prediction", "risk-reward"]],
    ["business & work", ["business", "saas", "marketplace", "b2b", "startup", "monetization", "logistics", "crm", "automation", "side-hustle"]],
    ["art & sound", ["generative", "art", "canvas", "webgl", "graphics", "three-js", "wallpaper", "screensaver", "color", "animation", "music", "generative-art"]],
    ["life & self", ["productivity", "quantified-self", "calendar", "health", "habits", "relationships", "chores", "self-tracking", "wearable", "sleep", "focus", "email"]],
    ["ambient & toys", ["ambient", "desktop-toy", "whimsy", "menubar", "macos", "tamagotchi", "keepsake", "ritual"]],
    ["party games", ["party", "party-game", "social", "multiplayer", "competitive", "leaderboard", "matchmaking", "versus", "real-time", "hidden"]],
    ["games", ["game", "browser-game", "procedural", "procgen", "arcade", "speedrun", "sandbox", "gamedev"]],
  ];
  const domTag = new Map<string, number>(); // tag -> rank of the FIRST bucket that lists it
  ORDER.forEach(([, tags], i) => tags.forEach((t) => { if (!domTag.has(t)) domTag.set(t, i); }));
  nodes.forEach((d) => {
    let bestRank = Infinity;
    (d.tags || []).forEach((t) => { const r = domTag.get(t); if (r != null && r < bestRank) bestRank = r; });
    d.galaxy = bestRank === Infinity ? "other" : ORDER[bestRank][0];
  });
  const galaxyKeys = ORDER.map(([name]) => name).filter((g) => nodes.some((n) => n.galaxy === g));
  if (nodes.some((n) => n.galaxy === "other")) galaxyKeys.push("other");
  // Give each galaxy a packing radius from its members, then lay the galaxies out as
  // NON-OVERLAPPING blobs via a mini force-sim on the cluster centers — so the clusters
  // read as separate islands with whitespace between, not one continuous ring.
  const GAP = 52; // empty space between a sun's edge and the innermost ideas (the "ring gap")
  const gmembers: Record<string, Node[]> = {};
  nodes.forEach((d) => (gmembers[d.galaxy!] = gmembers[d.galaxy!] || []).push(d));
  const clusterR: Record<string, number> = {};
  const sunR: Record<string, number> = {};
  const ringInner: Record<string, number> = {}; // sun center → inner edge of the ring (gap boundary)
  const orbitR: Record<string, number> = {};    // sun center → the ring band the ideas hug
  galaxyKeys.forEach((gk) => {
    const mem = gmembers[gk];
    const area = mem.reduce((s, m) => s + Math.PI * (m.r + 5) * (m.r + 5), 0);
    sunR[gk] = Math.max(44, Math.min(96, 36 + Math.sqrt(mem.length) * 8));
    const inner = sunR[gk] + GAP;
    ringInner[gk] = inner;
    const outer = Math.sqrt(inner * inner + area / Math.PI); // annulus that holds the ideas
    orbitR[gk] = (inner + outer) / 2; // middle of the band
    clusterR[gk] = outer * 1.12 + 34; // + whitespace between galaxies
  });
  const seedR = Math.min(width, height) * 0.5;
  const centers = galaxyKeys.map((gk, i) => {
    const a = (i / galaxyKeys.length) * 2 * Math.PI - Math.PI / 2;
    return { gk, r: clusterR[gk], x: width / 2 + seedR * Math.cos(a), y: height / 2 + seedR * Math.sin(a) };
  });
  const SPREAD = 1.5; // extra whitespace between galaxies (collide radius > actual cluster radius)
  d3.forceSimulation(centers as unknown as d3.SimulationNodeDatum[])
    .force("collide", d3.forceCollide<{ r: number } & d3.SimulationNodeDatum>((c) => c.r * SPREAD).strength(1).iterations(8))
    .force("x", d3.forceX(width / 2).strength(0.05))
    .force("y", d3.forceY(height / 2).strength(0.05))
    .stop()
    .tick(320);
  const gpos: Record<string, { x: number; y: number }> = {};
  centers.forEach((c) => { gpos[c.gk] = { x: c.x, y: c.y }; });
  // seed each idea in the ring (annulus beyond the gap) so the settle only tightens packing
  nodes.forEach((d) => {
    const p = gpos[d.galaxy!];
    const inner = ringInner[d.galaxy!] + d.r;
    const rr = inner + Math.sqrt(Math.random()) * Math.max(0, clusterR[d.galaxy!] - inner);
    const a = Math.random() * 2 * Math.PI;
    d.x = p.x + rr * Math.cos(a); d.y = p.y + rr * Math.sin(a);
  });

  // Each idea orbits its galaxy's sun: a firm outward floor keeps the whole bubble beyond
  // the gap (so the center stays empty), and a gentle pull hugs it toward the ring band.
  const orbit = (alpha: number) => {
    for (const d of nodes) {
      const c = gpos[d.galaxy!];
      const dx = d.x - c.x, dy = d.y - c.y;
      const dist = Math.hypot(dx, dy) || 0.01;
      const ux = dx / dist, uy = dy / dist;
      const floor = ringInner[d.galaxy!] + d.r; // whole bubble stays outside the gap
      if (dist < floor) {
        const push = (floor - dist) * alpha; // firm floor
        d.vx = (d.vx || 0) + ux * push;
        d.vy = (d.vy || 0) + uy * push;
      } else {
        const pull = (orbitR[d.galaxy!] - dist) * 0.12 * alpha; // gentle hug toward the band
        d.vx = (d.vx || 0) + ux * pull;
        d.vy = (d.vy || 0) + uy * pull;
      }
    }
  };

  // lastSimTick: the sim's own timer only runs after a reheat (drag, vote resize). The
  // synchronous pre-settle below leaves alpha just above d3's threshold on big clouds, so
  // "alpha > x" alone kept the render loop drawing at ~33fps forever; ask whether the
  // timer actually ticked recently instead.
  let lastSimTick = -Infinity;
  const sim = d3.forceSimulation<Node>(nodes)
    .force("collide", d3.forceCollide<Node>().radius((d) => d.r + 3).strength(1).iterations(4))
    .force("orbit", orbit)
    .alphaDecay(0.03)
    .on("tick", () => { lastSimTick = performance.now(); wake(); });

  // ---- view transform (pan/zoom). d3-zoom owns it on the canvas element; we read it back. ----
  let transform = d3.zoomIdentity;
  // until the viewer pans or zooms, a resize (phone rotation, mobile browsers settling their
  // viewport after load, a desktop window resize) re-fits the whole cloud instead of
  // leaving it framed for the old size and cut off at the edges
  let userMoved = false;

  // ---- animation-loop state (declared early: paint()/tick call wake() during setup) ----
  const IDLE_MS = 4000;   // freeze the wobble after this long with no interaction
  const FRAME_MS = 30;    // ~33fps cap for the ambient redraw
  let raf = 0;
  let running = false;
  let paused = false;   // panel open etc. — suppress the ambient wobble (interactions still draw)
  let wobbleAmp = 1;    // ambient-wobble amplitude, eased 1↔0 so motion settles/resumes smoothly
  let lastFrame = 0;
  let lastActivity = performance.now();
  function wake() {
    lastActivity = performance.now();
    if (!running) { running = true; raf = requestAnimationFrame(frame); }
  }

  // ---- heat coloring: recompute each node's rank fraction from AI score + votes ----
  let curVotes: Record<string, number> = {};
  function paint() {
    const scoreOf = (n: Node) => (Number.isFinite(n.score) ? n.score : 50);
    let minS = Infinity, maxS = -Infinity;
    for (const n of nodes) {
      const s = scoreOf(n);
      if (s < minS) minS = s;
      if (s > maxS) maxS = s;
    }
    const heat = new Map<string, number>();
    nodes.forEach((n) => {
      const ns = maxS > minS ? (scoreOf(n) - minS) / (maxS - minS) : 0.5;
      heat.set(n.slug, ns + 2 * (curVotes[n.slug] || 0));
    });
    const order = [...nodes].sort((a, b) => heat.get(a.slug)! - heat.get(b.slug)!);
    const last = Math.max(1, order.length - 1);
    order.forEach((n, i) => { n._p = i / last; });
    nodes.forEach((n) => { heatBySlug.set(n.slug, n._p!); n._gradKey = undefined; }); // invalidate cached gradients
    wake();
  }

  // upvotes visibly grow the bubble too (+16% radius each, capped)
  const VOTE_SIZE = 0.16;
  function resize() {
    let changed = false;
    for (const n of nodes) {
      const v = Math.max(-4, Math.min(8, curVotes[n.slug] || 0));
      const nr = n._baseR! * Math.max(0.55, 1 + VOTE_SIZE * v);
      if (Math.abs(nr - n.r) > 0.5) { n.r = nr; changed = true; n._lines = undefined; n._gradKey = undefined; }
    }
    if (changed) sim.alpha(0.4).restart();
  }
  paint();

  // ---- hit-testing (replaces per-element SVG events). Reverse scan so the topmost
  // (last-drawn) bubble wins; dimmed & tiny bubbles are non-interactive. ----
  let dimPred: DimPredicate = () => false;
  function hitTest(wx: number, wy: number): Node | null {
    for (let i = nodes.length - 1; i >= 0; i--) {
      const d = nodes[i];
      if (dimPred(d)) continue;
      const rx = d._rx ?? d.x, ry = d._ry ?? d.y;
      const dx = wx - rx, dy = wy - ry;
      if (dx * dx + dy * dy <= d.r * d.r) return d;
    }
    return null;
  }
  const worldFromEvent = (ev: { clientX: number; clientY: number }) => {
    const rect = canvasEl.getBoundingClientRect();
    return transform.invert([ev.clientX - rect.left, ev.clientY - rect.top]);
  };

  // ---- zoom (pan + wheel). Coexists with node-drag: pan only fires on empty space. ----
  const zoom = d3.zoom<HTMLCanvasElement, unknown>()
    .scaleExtent([0.02, 4])
    .filter((event: any) => {
      if (event.type === "wheel") return !event.ctrlKey; // wheel always zooms
      if (event.button) return false;
      const [wx, wy] = worldFromEvent(event.touches ? event.touches[0] : event);
      return !hitTest(wx, wy); // pan only when NOT on a bubble (bubbles are dragged instead)
    })
    .on("zoom", (event) => {
      if (event.sourceEvent) userMoved = true;
      transform = event.transform;
      handlers.onView?.(transform.x, transform.y, transform.k);
      wake();
    });
  const canvas = d3.select(canvasEl);
  canvas.call(zoom).on("dblclick.zoom", null);

  // ---- node drag: subject returns the bubble under the pointer (in screen coords so
  // d3-drag's event.x/y stay in screen space); we invert to world to pin fx/fy. ----
  const drag = d3.drag<HTMLCanvasElement, unknown>()
    .clickDistance(12)
    .subject((event) => {
      const [wx, wy] = worldFromEvent(event.sourceEvent);
      const n = hitTest(wx, wy);
      if (!n) return null as any;
      const [sx, sy] = transform.apply([n._rx ?? n.x, n._ry ?? n.y]);
      return { node: n, x: sx, y: sy };
    })
    .on("start", (event) => {
      const n = (event.subject as any).node as Node;
      n.fx = n.x; n.fy = n.y;
      wake();
    })
    .on("drag", (event) => {
      const n = (event.subject as any).node as Node;
      const [wx, wy] = transform.invert([event.x, event.y]);
      sim.alphaTarget(0.35).restart();
      n.fx = wx; n.fy = wy;
      wake();
    })
    .on("end", (event) => {
      const n = (event.subject as any).node as Node;
      // pin the bubble where it was dropped (matches the old behavior: no snap-back)
      n.fx = n.x; n.fy = n.y;
      sim.alphaTarget(0).alpha(0.35).restart();
      wake();
    });
  canvas.call(drag);

  // click → select (d3-drag suppresses this when the pointer moved past clickDistance)
  canvasEl.addEventListener("click", (ev) => {
    const [wx, wy] = worldFromEvent(ev);
    const n = hitTest(wx, wy);
    if (n) handlers.onSelect(n);
  });

  // ---- hover + local cursor streaming ----
  let hovered: Node | null = null;
  let lastCursor = 0;
  canvasEl.addEventListener("mousemove", (ev) => {
    wake();
    const [wx, wy] = worldFromEvent(ev);
    const n = hitTest(wx, wy);
    if (n !== hovered) {
      hovered = n;
      handlers.onHover(n ? n : null, ev.clientY);
      canvasEl.style.cursor = n ? "pointer" : "";
    }
    if (handlers.onCursor && ev.timeStamp - lastCursor > 45) {
      lastCursor = ev.timeStamp;
      handlers.onCursor(wx, wy);
    }
  });
  canvasEl.addEventListener("mouseleave", () => {
    if (hovered) { hovered = null; handlers.onHover(null); }
  });

  // ---- live peer cursors ----
  const peerMap = new Map<string, CloudPeer>();
  const CURSOR_PATH = new Path2D("M0 0 L0 15 L4 11.5 L6.6 17.2 L8.7 16.2 L6.1 10.6 L11 10.4 Z");
  // unit four-point star for the galaxy suns
  const SPARK = new Path2D("M0 -1 Q0.14 -0.14 1 0 Q0.14 0.14 0 1 Q-0.14 0.14 -1 0 Q-0.14 -0.14 0 -1 Z");

  // ---- WASD / arrow-key panning ----
  const panKeys = new Set<string>();
  const PAN_MAP: Record<string, [number, number]> = {
    arrowup: [0, 1], w: [0, 1], arrowdown: [0, -1], s: [0, -1],
    arrowleft: [1, 0], a: [1, 0], arrowright: [-1, 0], d: [-1, 0],
  };
  const isTyping = (el: EventTarget | null) => {
    const t = el as HTMLElement | null;
    return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
    const k = e.key.toLowerCase();
    if (!PAN_MAP[k]) return;
    e.preventDefault();
    panKeys.add(k);
    wake();
  };
  const onKeyUp = (e: KeyboardEvent) => { panKeys.delete(e.key.toLowerCase()); };
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  // pre-settle synchronously, then freeze the sim (drag/vote reheat it). Fewer ticks for big
  // clouds: they're seeded pre-spread in their rings already, so the settle only tightens
  // packing — 360 ticks over 1000+ nodes is a needless load-time hang.
  sim.stop();
  const SETTLE = nodes.length > 800 ? 170 : 360;
  for (let i = 0; i < SETTLE; i++) sim.tick();
  nodes.forEach((d) => { d._rx = d.x; d._ry = d.y; });

  // fit the whole settled cloud into view (used on load and by the reset button)
  function fitView(animate = false) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    nodes.forEach((d) => {
      minX = Math.min(minX, d.x - d.r); maxX = Math.max(maxX, d.x + d.r);
      minY = Math.min(minY, d.y - d.r); maxY = Math.max(maxY, d.y + d.r);
    });
    const pad = width < 640 ? 24 : 80;
    // floor 0.1: phones need to go that far out for the whole sky to fit (0.15 clipped it)
    const kFor = () => Math.max(0.1, Math.min(1, (width - pad) / (maxX - minX), (height - pad) / (maxY - minY)));
    // galaxy names are drawn at a near-constant screen size, so their world-space extent
    // depends on the zoom: fit the bubbles, widen the box by the labels at that zoom, refit
    let fitK = kFor();
    galaxyKeys.forEach((gk) => {
      const p = gpos[gk];
      const fs = Math.max(14, Math.min(34, 13.5 / fitK));
      const hw = galaxyName(gk).length * fs * 0.27;
      minX = Math.min(minX, p.x - hw); maxX = Math.max(maxX, p.x + hw);
      maxY = Math.max(maxY, p.y + sunR[gk] * 0.45 + 6 + fs * 1.25);
    });
    fitK = kFor();
    const tx = width / 2 - (fitK * (minX + maxX)) / 2;
    const ty = height / 2 - (fitK * (minY + maxY)) / 2;
    const t = d3.zoomIdentity.translate(tx, ty).scale(fitK);
    (animate ? canvas.transition().duration(420) as any : canvas).call(zoom.transform, t);
    wake();
  }
  fitView(false);

  let seenSet = new Set<string>();

  // ---- rendering ----
  // On phones / coarse pointers OR very large clouds, drop the continuous ambient wobble
  // (the main per-frame cost). Elsewhere it plays until the cloud goes idle.
  const reduceMotion = window.matchMedia?.("(pointer: coarse)")?.matches
    || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    || window.innerWidth <= 640 || nodes.length > 600;

  function bodyGradient(n: Node): CanvasGradient {
    const p = n._p ?? 0.5;
    const key = `${Math.round(p * 200)}|${Math.round(n.r)}`;
    if (n._gradKey === key && n._grad) return n._grad;
    const r = n.r;
    const [cr, cg, cb] = heatRGB(p);
    const g = ctx.createRadialGradient(-r * 0.15, -r * 0.2, r * 0.06, 0, 0, r * 1.05);
    g.addColorStop(0, `rgba(${cr},${cg},${cb},0.46)`);
    g.addColorStop(0.6, `rgba(${cr},${cg},${cb},0.18)`);
    g.addColorStop(1, `rgba(${cr},${cg},${cb},0.1)`);
    n._grad = g; n._gradKey = key;
    n._stroke = `rgba(${cr},${cg},${cb},0.85)`;
    return g;
  }

  // which galaxies still have a visible (un-dimmed) member — a sun whose whole ring is
  // filtered out fades with it, so a search doesn't leave a sky full of empty labels
  const galaxyLit = new Map<string, boolean>();
  function computeGalaxyLit() {
    galaxyKeys.forEach((gk) => galaxyLit.set(gk, false));
    for (const d of nodes) if (!dimPred(d)) galaxyLit.set(d.galaxy!, true);
  }

  function draw(t: number) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.k, transform.k);
    const k = transform.k;

    // viewport bounds in world coords (for culling)
    const [vx0, vy0] = transform.invert([0, 0]);
    const [vx1, vy1] = transform.invert([width, height]);
    const cullPad = 120 / k;
    const cMinX = vx0 - cullPad, cMinY = vy0 - cullPad, cMaxX = vx1 + cullPad, cMaxY = vy1 + cullPad;

    // 1) nebula discs behind each galaxy (faint; structure, not content)
    for (const gk of galaxyKeys) {
      const p = gpos[gk], R = clusterR[gk] * 0.94;
      const lit = galaxyLit.get(gk) !== false;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
      g.addColorStop(0, lit ? "rgba(140,160,230,0.075)" : "rgba(140,160,230,0.025)");
      g.addColorStop(0.68, "rgba(130,150,220,0.025)");
      g.addColorStop(1, "rgba(130,150,220,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, 2 * Math.PI); ctx.fill();
    }

    // 2) rays from each idea to its galaxy sun (skip when dimmed / far offscreen).
    // PERF: at full-cloud zoom every ray overlaps into an unreadable hairball AND costs one
    // stroke per node (1000s/frame), so skip the whole pass when zoomed out — only draw rays
    // once you're zoomed in enough to actually read them, where culling leaves just a handful.
    if (k > 0.22) {
      ctx.lineWidth = 1;
      for (const d of nodes) {
        const rx = d._rx ?? d.x, ry = d._ry ?? d.y;
        if (rx < cMinX || rx > cMaxX || ry < cMinY || ry > cMaxY) continue;
        const c = gpos[d.galaxy!];
        ctx.strokeStyle = dimPred(d) ? "rgba(190,205,240,0.04)" : "rgba(190,205,240,0.18)";
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(c.x, c.y); ctx.stroke();
      }
    }

    // 3) galaxy suns, drawn like a star chart's named stars: a small crisp core, a soft
    // halo, a hairline ring marking the sun's reach, and the domain name set in italic
    // beneath it. Deliberately dimmer than the ideas — suns are structure, ideas content.
    for (const gk of galaxyKeys) {
      const p = gpos[gk], R = sunR[gk];
      const lit = galaxyLit.get(gk) !== false;
      ctx.globalAlpha = lit ? 1 : 0.28;
      const core = R * 0.3;
      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R * 1.05);
      glow.addColorStop(0, "rgba(255,240,214,0.42)");
      glow.addColorStop(0.3, "rgba(255,226,180,0.14)");
      glow.addColorStop(1, "rgba(255,220,170,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(p.x, p.y, R * 1.05, 0, 2 * Math.PI); ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(255,232,196,0.16)";
      ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, 2 * Math.PI); ctx.stroke();
      // the sun itself: a four-point star (the same mark as the wordmark), so a sun can't
      // be mistaken for an idea bubble or an "unseen" point
      ctx.fillStyle = "rgba(255,246,228,0.96)";
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(core * 1.5, core * 1.5); ctx.fill(SPARK); ctx.restore();
      if (k > 0.12) {
        // label size is clamped in SCREEN px so it stays readable when zoomed out
        const fsz = Math.max(14, Math.min(34, 13.5 / k));
        ctx.font = `italic 500 ${fsz.toFixed(1)}px "Newsreader", Georgia, serif`;
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        ctx.lineJoin = "round";
        ctx.lineWidth = Math.max(3, Math.min(12, 3.2 / k)); ctx.strokeStyle = "rgba(8,12,22,0.85)";
        const ly = p.y + core * 1.5 + 6;
        const label = galaxyName(gk);
        ctx.strokeText(label, p.x, ly);
        ctx.fillStyle = "rgba(246,236,218,0.94)";
        ctx.fillText(label, p.x, ly);
      }
      ctx.globalAlpha = 1;
    }

    // 4a) BLOOM pass — hot (high-heat) bubbles blow out and bleed light into their
    // neighbours. globalCompositeOperation "lighter" sums overlapping glows, so the hottest
    // clusters glow brightest and the very hottest go white-hot. Cool bubbles add ~nothing.
    // PERF: bloom allocates a fresh radial gradient per hot bubble — at full-cloud zoom that
    // is hundreds of allocations/frame for glows too small to even see. Skip the entire pass
    // when zoomed out, and skip individual bubbles once they're under ~7px on screen.
    if (k > 0.16) {
    ctx.globalCompositeOperation = "lighter";
    for (const d of nodes) {
      if (dimPred(d)) continue;
      const rx = d._rx ?? d.x, ry = d._ry ?? d.y;
      if (rx < cMinX || rx > cMaxX || ry < cMinY || ry > cMaxY) continue;
      if (d.r * k < 7) continue; // skip bloom on tiny (zoomed-out) bubbles
      const p = d._p ?? 0.5;
      const hv = d._hv ?? 0;
      // only the hot HALF blooms, ramping steeply — cool bubbles stay dark so the hot ones
      // pop by contrast (they're still visible via their body + stroke).
      let heat = (p - 0.5) / 0.5;
      heat = heat > 0 ? heat * heat : 0; // quadratic ramp, 0 below the midline
      if (heat < 0.015 && hv < 0.01) continue;
      const [hr, hg, hb] = heatRGB(p);
      const glowA = 0.5 * heat + 0.2 * hv;           // colored bloom, no white haze
      const R = d.r * (1.3 + 1.6 * heat + 0.3 * hv);
      const g = ctx.createRadialGradient(rx, ry, 0, rx, ry, R);
      g.addColorStop(0, `rgba(${hr},${hg},${hb},${glowA.toFixed(3)})`);
      g.addColorStop(0.4, `rgba(${hr},${hg},${hb},${(glowA * 0.3).toFixed(3)})`);
      g.addColorStop(1, `rgba(${hr},${hg},${hb},0)`);
      ctx.fillStyle = g;
      // an annulus, not a disc: the glow rings the bubble and leaves its face (and the
      // title on it) at full contrast
      ctx.beginPath(); ctx.arc(rx, ry, R, 0, 2 * Math.PI); ctx.arc(rx, ry, d.r * 0.92, 0, 2 * Math.PI, true); ctx.fill();
    }
    }
    ctx.globalCompositeOperation = "source-over";

    // 4b) idea bubbles (bodies, titles, pips)
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const d of nodes) {
      const rx = d._rx ?? d.x, ry = d._ry ?? d.y;
      if (rx < cMinX || rx > cMaxX || ry < cMinY || ry > cMaxY) continue;
      const dim = dimPred(d);
      const hv = d._hv ?? 0;                 // hover animation 0..1
      const er = d.r * k;                    // effective on-screen radius (LOD gate)
      const alpha = dim ? 0.06 : 1;
      ctx.globalAlpha = alpha;

      // Always render the full glassy bubble (never a degraded flat dot/marble) so the
      // cloud looks the same at every zoom — just smaller when zoomed out.
      ctx.save();
      ctx.translate(rx, ry);

      // body (glassy gradient + bright stroke ring), spring-scaled on hover
      const bodyScale = 1 + 0.075 * hv;
      ctx.save();
      ctx.scale(bodyScale, bodyScale);
      ctx.fillStyle = bodyGradient(d);
      ctx.beginPath(); ctx.arc(0, 0, d.r, 0, 2 * Math.PI); ctx.fill();
      ctx.lineWidth = (1.4 + 0.8 * hv);
      ctx.strokeStyle = d._stroke!;
      ctx.stroke();
      ctx.restore();

      // title (drawn at all zooms; fitLines scales/truncates it to the circle)
      if (er > 6 && !dim) {
        if (!d._lines) { const fit = fitLines(ctx, d); d._lines = fit.lines; d._fs = fit.fs; }
        const fs = d._fs!, lineH = fs * 1.1;
        ctx.font = BUBBLE_FONT.replace("%FS", fs.toFixed(1));
        // Small text gets a dark halo stroke (instead of the old blurred shadow) so it holds
        // up over bright bubbles; once the title is >= 15px on screen it reads fine bare,
        // and stroking big glyphs every frame was the main cost of zooming in.
        const halo = fs * k < 15;
        if (halo) { ctx.lineJoin = "round"; ctx.lineWidth = Math.max(2.5, fs * 0.28); ctx.strokeStyle = "rgba(6,9,18,0.72)"; }
        ctx.fillStyle = "#fbfbfe";
        const y0 = -((d._lines.length - 1) * lineH) / 2;
        for (let i = 0; i < d._lines.length; i++) {
          if (halo) ctx.strokeText(d._lines[i], 0, y0 + i * lineH);
          ctx.fillText(d._lines[i], 0, y0 + i * lineH);
        }
      }

      // "unseen" mark: a small bright point on the rim, like a new star on the chart
      if (er > 8 && !dim && !seenSet.has(d.slug)) {
        const px = d.r * 0.72, py = -d.r * 0.72;
        ctx.fillStyle = "rgba(6,9,18,0.9)";
        ctx.beginPath(); ctx.arc(px, py, 5, 0, 2 * Math.PI); ctx.fill();
        ctx.fillStyle = "#fff6e4";
        ctx.beginPath(); ctx.arc(px, py, 3.2, 0, 2 * Math.PI); ctx.fill();
      }

      ctx.restore();
      ctx.globalAlpha = 1;
    }

    // 5) peer cursors (constant on-screen size)
    if (peerMap.size) {
      for (const peer of peerMap.values()) {
        ctx.save();
        ctx.translate(peer.x, peer.y);
        ctx.scale(1 / k, 1 / k);
        ctx.fillStyle = peer.color || "#8ab4ff";
        ctx.lineWidth = 1; ctx.strokeStyle = "rgba(4,5,10,0.6)";
        ctx.fill(CURSOR_PATH); ctx.stroke(CURSOR_PATH);
        if (peer.name) {
          ctx.font = '600 12px "Atkinson Hyperlegible Next", system-ui, sans-serif';
          ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
          ctx.lineWidth = 3; ctx.strokeStyle = "rgba(4,5,10,0.82)";
          ctx.strokeText(peer.name, 14, 13);
          ctx.fillStyle = peer.color || "#8ab4ff";
          ctx.fillText(peer.name, 14, 13);
        }
        ctx.restore();
      }
    }
  }

  // ---- animation loop: pan, wobble, hover ease, idle-stop ----
  function frame(ts: number) {
    // key-held panning (every frame for smoothness)
    if (panKeys.size) {
      let dx = 0, dy = 0;
      panKeys.forEach((key) => { dx += PAN_MAP[key][0]; dy += PAN_MAP[key][1]; });
      if (dx || dy) {
        userMoved = true;
        const step = 20 / transform.k; // ~1200px/s on-screen, constant at any zoom
        canvas.call(zoom.translateBy, dx * step, dy * step);
      }
    }

    // ease hover scale toward its target; note if anything is still animating
    let hoverAnimating = false;
    for (const d of nodes) {
      const target = d === hovered ? 1 : 0;
      const cur = d._hv ?? 0;
      if (Math.abs(cur - target) > 0.005) {
        d._hv = cur + (target - cur) * 0.25;
        hoverAnimating = true;
      } else d._hv = target;
    }

    const idle = ts - lastActivity > IDLE_MS;
    // wobble is suppressed while the panel is open (paused), when idle, on reduced-motion,
    // or zoomed way out. Ease the amplitude toward the target so it settles/resumes smoothly
    // instead of snapping (the snap looked "funky" as the panel opened).
    const wobbleWanted = !reduceMotion && !paused && !idle && transform.k > 0.08;
    wobbleAmp += ((wobbleWanted ? 1 : 0) - wobbleAmp) * 0.16;
    if (wobbleAmp < 0.01) wobbleAmp = 0;
    const simActive = sim.alpha() > sim.alphaMin() && ts - lastSimTick < 250;
    const recentlyActive = ts - lastActivity < 160; // keep drawing right after any interaction

    if (ts - lastFrame >= FRAME_MS) {
      lastFrame = ts;
      const tsec = ts / 1000;
      const [vx0, vy0] = transform.invert([0, 0]);
      const [vx1, vy1] = transform.invert([width, height]);
      const pad2 = 90 / transform.k;
      const wMinX = vx0 - pad2, wMinY = vy0 - pad2, wMaxX = vx1 + pad2, wMaxY = vy1 + pad2;
      for (const d of nodes) {
        if (d.fx != null) { d._rx = d.x; d._ry = d.y; continue; } // pinned/dragged: exact
        if (wobbleAmp > 0 && d.x >= wMinX && d.x <= wMaxX && d.y >= wMinY && d.y <= wMaxY) {
          const sx = 0.45 + (d._ph % 0.7);
          const sy = 0.4 + ((d._ph * 1.3) % 0.7);
          d._rx = d.x + Math.sin(tsec * sx + d._ph) * 8 * wobbleAmp;
          d._ry = d.y + Math.cos(tsec * sy + d._ph * 1.3) * 7 * wobbleAmp;
        } else { d._rx = d.x; d._ry = d.y; }
      }
      draw(ts);
    }

    // keep looping while anything can still change; otherwise idle-stop (0 fps)
    if (simActive || panKeys.size || hoverAnimating || wobbleAmp > 0 || recentlyActive) {
      raf = requestAnimationFrame(frame);
    } else {
      running = false; // any interaction (incl. wheel-zoom while the panel is open) calls wake()
    }
  }

  computeGalaxyLit();
  handlers.onReady?.();
  draw(performance.now());
  wake();

  // Titles are measured once and cached. If the web font arrives after the first paint,
  // re-measure so wrapped lines match the face actually drawn.
  document.fonts?.ready.then(() => { nodes.forEach((n) => { n._lines = undefined; }); wake(); }).catch(() => {});

  const onResize = () => {
    width = window.innerWidth; height = window.innerHeight;
    sizeCanvas();
    if (!userMoved) fitView(false);
    wake();
  };
  window.addEventListener("resize", onResize);

  function applyDim() { computeGalaxyLit(); wake(); }

  return {
    setDim(pred: DimPredicate) { dimPred = pred; applyDim(); },
    setVotes(v: Record<string, number>) { curVotes = v || {}; resize(); paint(); },
    setSeen(seen: Set<string>) { seenSet = seen; wake(); },
    setPeer(p: CloudPeer) {
      const ex = peerMap.get(p.id);
      if (ex) { ex.x = p.x; ex.y = p.y; if (p.name) ex.name = p.name; if (p.color) ex.color = p.color; }
      else peerMap.set(p.id, { id: p.id, x: p.x, y: p.y, name: p.name || "someone", color: p.color || "#8ab4ff" });
      wake();
    },
    removePeer(id: string) { peerMap.delete(id); wake(); },
    zoomBy(factor: number) {
      userMoved = true;
      canvas.transition().duration(200).call(zoom.scaleBy, factor, [width / 2, height / 2]);
      wake();
    },
    panBy(dx: number, dy: number) {
      userMoved = true;
      canvas.transition().duration(200).call(zoom.translateBy, dx / transform.k, dy / transform.k);
      wake();
    },
    resetView() { userMoved = false; fitView(true); },
    setPaused(v: boolean) {
      if (paused === v) return;
      paused = v;
      // don't hard-stop: interactions (wheel-zoom/pan/drag) must still redraw while the panel
      // is open. Pausing only eases the ambient wobble to rest, then the loop idle-stops on its
      // own; unpausing eases it back. Clear hover so no bubble stays stuck at hover scale.
      if (v) hovered = null;
      wake();
    },
    destroy() {
      cancelAnimationFrame(raf);
      running = false;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      sim.stop();
      heatBySlug.clear();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    },
  };
}

export { colorOf, colorAlpha };
