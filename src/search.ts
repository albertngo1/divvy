import type { Idea } from "./types";
import { canonTags } from "./tags.ts";

// One definition of "does this idea match the current filters", shared by the cloud's
// dimming and the search results list, so the two can never disagree.

export function normQuery(q: string): string {
  return (q || "").trim().toLowerCase();
}

export function matchesQuery(d: Idea, q: string): boolean {
  const query = normQuery(q);
  if (!query) return true;
  return (
    d.title.toLowerCase().includes(query) ||
    (d.hook || "").toLowerCase().includes(query) ||
    canonTags(d.tags).some((t) => t.includes(query))
  );
}

export function matchesTags(d: Idea, active: Set<string>): boolean {
  if (!active.size) return true;
  return canonTags(d.tags).some((t) => active.has(t));
}

export function isVisible(d: Idea, q: string, active: Set<string>): boolean {
  return matchesTags(d, active) && matchesQuery(d, q);
}

// Ranked matches for the results list: title hits first (a title that starts with the
// query beats one that merely contains it), then tag hits, then hook-only hits. Ties keep
// the higher AI score first so the list leads with the stronger ideas.
export function searchIdeas(ideas: Idea[], q: string, active: Set<string> = new Set(), limit = 6): Idea[] {
  const query = normQuery(q);
  if (!query) return [];
  const rankOf = (d: Idea) => {
    const t = d.title.toLowerCase();
    if (t.startsWith(query)) return 0;
    if (t.includes(query)) return 1;
    if (canonTags(d.tags).some((x) => x.includes(query))) return 2;
    return 3;
  };
  return ideas
    .filter((d) => isVisible(d, query, active))
    .map((d) => ({ d, r: rankOf(d) }))
    .sort((a, b) => a.r - b.r || (b.d.score || 0) - (a.d.score || 0) || a.d.title.localeCompare(b.d.title))
    .slice(0, limit)
    .map((x) => x.d);
}
