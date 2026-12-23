import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { Idea, IdeasFile } from "./types";
import { connectPresence, type PresenceHandle } from "./presence";
import Cloud, { type CloudApi } from "./components/Cloud";
import Starfield, { type StarfieldApi } from "./components/Starfield";
import Scoreboard from "./components/Scoreboard";
import TopBar from "./components/TopBar";
import Controls from "./components/Controls";
import TagFilter from "./components/TagFilter";
import ColorKey from "./components/ColorKey";
import ViewControls from "./components/ViewControls";
import Tooltip from "./components/Tooltip";
import FilterBar from "./components/FilterBar";
import IdeaPanel from "./components/IdeaPanel";
import About from "./components/About";
import Daily from "./components/Daily";
import { pickDaily, todayKey } from "./daily.ts";
import { isVisible, normQuery, searchIdeas } from "./search.ts";
import { escapeTarget } from "./escape.ts";

// shallow-equal two vote-count maps, so an unchanged poll doesn't churn the cloud
function sameCounts(a: Record<string, number>, b: Record<string, number>) {
  const ak = Object.keys(a);
  if (ak.length !== Object.keys(b).length) return false;
  for (const k of ak) if (a[k] !== b[k]) return false;
  return true;
}

export default function App() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [lastScan, setLastScan] = useState("");
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [resultsOpen, setResultsOpen] = useState(false);
  const [activeTags, setActiveTags] = useState<Set<string>>(new Set());
  const [hovered, setHovered] = useState<Idea | null>(null);
  const [hoverY, setHoverY] = useState(0);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [dailyOpen, setDailyOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [votes, setVotes] = useState<Record<string, number>>({}); // net count per idea (can be negative)
  const [voted, setVoted] = useState<Record<string, number>>({}); // this browser's own votes: slug -> 1 | -1
  const [views, setViews] = useState<Record<string, number>>({}); // shared total view counts
  const [seen, setSeen] = useState<Set<string>>(() => {           // slugs THIS browser has opened
    try { return new Set<string>(JSON.parse(localStorage.getItem("divvy_seen") || "[]")); } catch { return new Set(); }
  });
  const votedRef = useRef(voted);
  votedRef.current = voted;
  const votesRef = useRef(votes);
  votesRef.current = votes;
  const seenRef = useRef(seen);
  seenRef.current = seen;
  const cloudRef = useRef<CloudApi>(null);        // push peer cursors in imperatively
  const presenceRef = useRef<PresenceHandle | null>(null);
  const starfieldRef = useRef<StarfieldApi>(null); // parallax background driven by pan/zoom

  // the open idea lives in the URL (?idea=<slug>) via React Router, so back/forward and
  // shared links Just Work. `selected` is derived from it; openIdea pushes a history entry.
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSlug = searchParams.get("idea");
  const selected = useMemo(
    () => (selectedSlug ? ideas.find((i) => i.slug === selectedSlug) || null : null),
    [ideas, selectedSlug],
  );
  const selectedSlugRef = useRef(selectedSlug);
  selectedSlugRef.current = selectedSlug;
  const openIdea = useCallback((idea: Idea | null) => {
    setSearchParams((prev) => {
      const p = new URLSearchParams(prev);
      if (idea) p.set("idea", idea.slug); else p.delete("idea");
      return p;
    });
  }, [setSearchParams]);

  // realtime presence: live peer cursors + instant vote broadcasts (degrades silently
  // if the realtime Worker isn't deployed yet)
  useEffect(() => {
    const p = connectPresence({
      onPeer: (peer) => cloudRef.current?.setPeer(peer),
      onLeave: (id) => cloudRef.current?.removePeer(id),
      onVote: (slug, count) => setVotes((v) => ({ ...v, [slug]: count })),
    });
    presenceRef.current = p;
    return () => { p.close(); presenceRef.current = null; };
  }, []);

  useEffect(() => {
    fetch("./data/ideas.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: IdeasFile) => {
        const list = Array.isArray(data.ideas) ? data.ideas : [];
        setIdeas(list);
        setLastScan(data.lastScan || "");
        if (!list.length) setReady(true); // nothing to lay out: drop the loader now
        // a ?idea=<slug> deep link opens automatically — `selected` is derived from the URL
      })
      .catch(() => { setLoadError(true); setReady(true); });
  }, []);

  // opening an idea = a view: bump the shared count, and mark it seen for this browser
  useEffect(() => {
    const slug = selected?.slug;
    if (!slug) return;
    setViews((v) => ({ ...v, [slug]: (v[slug] || 0) + 1 })); // optimistic
    fetch("./api/view", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => { if (res && typeof res.count === "number") setViews((v) => ({ ...v, [slug]: res.count })); })
      .catch(() => {});
    setSeen((prev) => {
      if (prev.has(slug)) return prev;
      const n = new Set(prev); n.add(slug);
      try { localStorage.setItem("divvy_seen", JSON.stringify([...n])); } catch { /* ignore */ }
      return n;
    });
  }, [selected?.slug]);

  // Today's handful — computed once ideas land, stable for the calendar day. Reads votes/seen
  // at compute time via refs so the 5s vote poll and opening ideas don't reshuffle the set.
  const dailyPicks = useMemo(
    () => pickDaily(ideas, votesRef.current, seenRef.current, lastScan),
    [ideas, lastScan],
  );
  // Auto-open the spotlight at most once per calendar day (per browser). A deep link
  // (?idea=…) skips it — you came for something specific.
  useEffect(() => {
    if (!dailyPicks.length || selectedSlug) return;
    const key = todayKey();
    let last: string | null = null;
    try { last = localStorage.getItem("divvy_daily_shown"); } catch { /* ignore */ }
    if (last === key) return;
    setDailyOpen(true);
    try { localStorage.setItem("divvy_daily_shown", key); } catch { /* ignore */ }
  }, [dailyPicks.length, selectedSlug]);

  useEffect(() => { document.body.classList.toggle("ready", ready); }, [ready]);
  useEffect(() => { document.body.classList.toggle("panel-open", !!selected); }, [selected]);

  // Shift the top-center overlays (controls + hover tooltip) left ONLY by however much
  // they'd overlap the open panel — if there's already room, don't move. Published as the
  // --panel-shift CSS var so every centered overlay picks it up uniformly. Recomputed on
  // open + resize.
  useEffect(() => {
    const apply = () => {
      const vw = window.innerWidth;
      let shift = 0;
      if (selected && vw >= 1024) {
        const panelW = Math.min(600, vw * 0.94);
        const HALF = 280; // half the widest centered overlay (tooltip ≈520) + a little
        shift = Math.max(0, HALF + 24 + panelW - vw / 2); // +24 desired gap
      }
      document.body.style.setProperty("--panel-shift", shift + "px");
    };
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [selected]);

  // Live multi-user sync: poll the shared vote counts every few seconds (and on tab focus)
  // so everyone sees each other's upvotes within seconds — bubbles recolor/resize live.
  useEffect(() => {
    let alive = true;
    let mineKnown = false; // this browser's own votes are read once, from the first answer
    const pull = () =>
      fetch("./api/votes", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!alive || !data) return; // no answer: keep the counts on screen, don't zero them
          const next: Record<string, number> = data.counts || {};
          setVotes((prev) => (sameCounts(prev, next) ? prev : next)); // keep ref stable if unchanged
          setViews((prev) => (sameCounts(prev, data.views || {}) ? prev : (data.views || {})));
          if (!mineKnown) { mineKnown = true; setVoted(data.mine || {}); }
        })
        .catch(() => {});
    pull();
    const id = window.setInterval(() => { if (document.visibilityState === "visible") pull(); }, 5000);
    const onVis = () => { if (document.visibilityState === "visible") pull(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { alive = false; clearInterval(id); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  // dir = +1 (up) or -1 (down); clicking the current direction again clears the vote
  const vote = useCallback((slug: string, dir: 1 | -1) => {
    const cur = votedRef.current[slug] || 0;
    const nextVal = cur === dir ? 0 : dir;
    const delta = nextVal - cur;
    const setMine = (val: number) => setVoted((prev) => {
      const n = { ...prev };
      if (val === 0) delete n[slug]; else n[slug] = val;
      return n;
    });
    setMine(nextVal);
    const optimistic = (votesRef.current[slug] || 0) + delta;
    setVotes((v) => ({ ...v, [slug]: optimistic })); // optimistic
    presenceRef.current?.sendVote(slug, optimistic); // let peers see it immediately
    fetch("./api/vote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, dir }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (!res || typeof res.count !== "number") throw new Error("vote not saved");
        setVotes((v) => ({ ...v, [slug]: res.count }));
        presenceRef.current?.sendVote(slug, res.count); // reconcile peers to the server count
        setMine(res.val);
      })
      .catch(() => { // not saved: take it back, so the button never claims a vote that isn't counted
        setMine(cur);
        setVotes((v) => ({ ...v, [slug]: (v[slug] || 0) - delta }));
        presenceRef.current?.sendVote(slug, optimistic - delta);
      });
  }, []);

  // filter predicate: a bubble is dimmed if it fails the active tags OR the search
  const dim = useCallback((d: Idea) => !isVisible(d, search, activeTags), [activeTags, search]);

  const visibleCount = useMemo(() => ideas.filter((d) => !dim(d)).length, [ideas, dim]);
  const results = useMemo(() => searchIdeas(ideas, search, activeTags, 6), [ideas, search, activeTags]);
  const showResults = resultsOpen && !!normQuery(search);

  const toggleTag = useCallback((tag: string) => {
    setActiveTags((prev) => {
      const next = new Set(prev);
      next.has(tag) ? next.delete(tag) : next.add(tag);
      return next;
    });
  }, []);
  const clearFilters = useCallback(() => { setActiveTags(new Set()); setSearch(""); }, []);
  const onSearch = useCallback((v: string) => { setSearch(v); setResultsOpen(true); }, []);
  const pickResult = useCallback((d: Idea) => { setResultsOpen(false); openIdea(d); }, [openIdea]);

  const onHover = useCallback((d: Idea | null, y?: number) => { setHovered(d); if (d && typeof y === "number") setHoverY(y); }, []);
  const onSelect = useCallback((d: Idea) => openIdea(selectedSlugRef.current === d.slug ? null : d), [openIdea]);
  const onReady = useCallback(() => setReady(true), []);

  const openRandom = useCallback(() => {
    const pool = ideas.filter((d) => !dim(d));
    const arr = pool.length ? pool : ideas;
    if (arr.length) openIdea(arr[Math.floor(Math.random() * arr.length)]);
  }, [ideas, dim, openIdea]);

  // ONE Escape handler for every layer (see escape.ts for why the per-modal listeners
  // failed). Also: "/" jumps to search from anywhere that isn't already a text field.
  const escState = { daily: dailyOpen, about: aboutOpen, help: helpOpen, results: showResults, panel: !!selected, filtered: !!(search.trim() || activeTags.size) };
  const escRef = useRef(escState);
  escRef.current = escState;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const t = e.target as HTMLElement | null;
        if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
        e.preventDefault();
        document.getElementById("search")?.focus();
        return;
      }
      if (e.key !== "Escape") return;
      switch (escapeTarget(escRef.current)) {
        case "daily": setDailyOpen(false); break;
        case "about": setAboutOpen(false); break;
        case "help": setHelpOpen(false); break;
        case "results": setResultsOpen(false); break;
        case "panel": openIdea(null); break;
        case "filters": clearFilters(); break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [clearFilters, openIdea]);

  const closeDaily = useCallback(() => setDailyOpen(false), []);
  const closeAbout = useCallback(() => setAboutOpen(false), []);

  return (
    <>
      <Starfield ref={starfieldRef} />
      <div id="loader" className={"loader" + (ready ? " gone" : "")} aria-hidden={ready}>
        <div className="spinner" />
        <p>Loading ideas</p>
      </div>

      <TopBar count={ideas.length} lastScan={lastScan} onAbout={() => setAboutOpen(true)} />
      <About open={aboutOpen} onClose={closeAbout} />
      <Controls
        search={search} onSearch={onSearch} onRandom={openRandom} onToday={() => setDailyOpen(true)}
        results={results} matchCount={visibleCount} showResults={showResults}
        onPick={pickResult} onResultsOpen={setResultsOpen}
      />
      <Daily
        open={dailyOpen} picks={dailyPicks} total={ideas.length}
        onOpenIdea={openIdea} onClose={closeDaily}
      />

      <main id="stage">
        <h2 className="sr-only">Idea cloud</h2>
        <Cloud
          ref={cloudRef} ideas={ideas} dim={dim} votes={votes} seen={seen} paused={!!selected}
          onHover={onHover} onSelect={onSelect} onReady={onReady}
          onCursor={(x, y) => presenceRef.current?.sendCursor(x, y)}
          onView={(x, y, k) => starfieldRef.current?.setView(x, y, k)}
        />
        {ready && !ideas.length && (
          <div className="stage-empty" role="status">
            {loadError ? "The idea list didn't load. Refresh the page to try again." : "No ideas yet. The next scan adds the first ones."}
          </div>
        )}
        <Tooltip idea={hovered} votes={hovered ? votes[hovered.slug] || 0 : 0} atBottom={!!hovered && hoverY < 240} />
        <FilterBar search={search} activeTags={activeTags} visible={visibleCount} total={ideas.length} onClear={clearFilters} />
        <ColorKey />
        <ViewControls
          helpOpen={helpOpen} onToggleHelp={() => setHelpOpen((o) => !o)}
          onZoom={(f) => cloudRef.current?.zoomBy(f)}
          onPan={(dx, dy) => cloudRef.current?.panBy(dx, dy)}
          onReset={() => cloudRef.current?.resetView()}
        />
        <Scoreboard ideas={ideas} votes={votes} views={views} onOpen={openIdea} />
      </main>

      <TagFilter ideas={ideas} activeTags={activeTags} onToggle={toggleTag} onClear={clearFilters} />
      <IdeaPanel
        idea={selected} onClose={() => openIdea(null)} onToggleTag={toggleTag} activeTags={activeTags}
        voteCount={selected ? votes[selected.slug] || 0 : 0}
        viewCount={selected ? views[selected.slug] || 0 : 0}
        myVote={selected ? voted[selected.slug] || 0 : 0}
        onVote={vote}
      />
    </>
  );
}
