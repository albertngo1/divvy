// Where an idea came from, in words a visitor understands. The scanner records a source
// key on every idea; this turns it into the line shown above the idea's title. Unknown or
// internal keys return null and show nothing rather than leaking the raw key.
const LABELS: Record<string, string> = {
  news: "Found in the news",
  party: "Party game",
  hn: "Sparked by Hacker News",
  lobsters: "Sparked by Lobsters",
  github: "Sparked by GitHub trending",
  steam: "Sparked by Steam's charts",
  producthunt: "Sparked by Product Hunt",
  arxiv: "Sparked by a new paper on arXiv",
  wild: "Wildcard",
  brainstorm: "From a brainstorm",
  games: "Game idea",
};

export function sourceLabel(source: string | undefined | null): string | null {
  const k = (source || "").trim().toLowerCase();
  return LABELS[k] || null;
}
