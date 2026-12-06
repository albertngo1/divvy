// What Escape should close, topmost layer first. Every overlay used to register its own
// window keydown listener; App's listener re-rendered mid-dispatch, which detached the
// modal's listener before the browser reached it, so Escape never closed Today or About.
// One listener in App now asks this function which layer to close.

export type EscapeTarget = "daily" | "about" | "help" | "results" | "panel" | "filters" | null;

export interface EscapeState {
  daily: boolean;      // Today spotlight open
  about: boolean;      // About dialog open
  help: boolean;       // controls legend open
  results: boolean;    // search results list showing
  panel: boolean;      // idea panel open
  filtered: boolean;   // a search or tag filter is active
}

export function escapeTarget(s: EscapeState): EscapeTarget {
  if (s.daily) return "daily";
  if (s.about) return "about";
  if (s.help) return "help";
  if (s.results) return "results";
  if (s.panel) return "panel";
  if (s.filtered) return "filters";
  return null;
}
