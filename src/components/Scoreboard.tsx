import { useMemo, useState } from "react";
import type { Idea } from "../types";
import { heuristicScore } from "../score.ts";
import { colorOf } from "../cloud";
import Icon from "./Icon";

interface Props {
  ideas: Idea[];
  votes: Record<string, number>;
  views: Record<string, number>;
  onOpen: (d: Idea) => void;
}

// Ranked leaderboard of the hottest ideas — by heuristic score (AI score + votes).
// Scrollable; shows each idea's total view count. The score is tinted with the idea's
// heat color, so the list teaches what the colors in the cloud mean.
export default function Scoreboard({ ideas, votes, views, onOpen }: Props) {
  const [open, setOpen] = useState(() => !(typeof window !== "undefined" && window.matchMedia("(max-width: 640px)").matches));
  const ranked = useMemo(
    () =>
      ideas
        .map((d) => ({ d, h: heuristicScore(d.score, votes[d.slug] || 0) }))
        .sort((a, b) => b.h - a.h)
        .slice(0, 30),
    [ideas, votes],
  );
  if (!ideas.length) return null;

  return (
    <aside id="scoreboard" className={"scoreboard" + (open ? "" : " collapsed")} aria-label="Top ideas">
      <button className="sb-head" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="sb-list">
        <span className="sb-title">Top ideas</span>
        <Icon name="chevron" size={14} className="chev" />
      </button>
      <ol className="sb-list" id="sb-list">
        {ranked.map(({ d, h }, i) => (
          <li key={d.slug}>
            <button className="sb-row" onClick={() => onOpen(d)} title={d.title}>
              <span className="sb-rank">{i + 1}</span>
              <span className="sb-name">{d.title}</span>
              <span className="sb-views" aria-label={`${views[d.slug] || 0} views`}><Icon name="eye" size={12} />{views[d.slug] || 0}</span>
              <span className="sb-score" style={{ color: colorOf(d) }} aria-label={`score ${h}`}>{h}</span>
            </button>
          </li>
        ))}
      </ol>
    </aside>
  );
}
