import { useEffect, useRef, useState } from "react";
import type { Idea } from "../types";
import { colorOf } from "../cloud";
import { canonTags } from "../tags.ts";
import { heuristicScore } from "../score.ts";
import { sourceLabel } from "../source.ts";

// Fixed hover tooltip. Sits top-center by default, but flips to the bottom when the
// hovered bubble is up in the tooltip's zone — so it never hides what you're pointing at.
export default function Tooltip({ idea, votes, atBottom }: { idea: Idea | null; votes: number; atBottom: boolean }) {
  const [shown, setShown] = useState<Idea | null>(null);
  const [pos, setPos] = useState(false); // latched at-bottom; only changes on a real hover, not during fade-out
  const timer = useRef<number>();

  useEffect(() => {
    if (idea) {
      if (timer.current) clearTimeout(timer.current);
      setShown(idea);
      setPos(atBottom); // update position only while a bubble is actually hovered
    } else {
      timer.current = window.setTimeout(() => setShown(null), 200);
    }
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [idea, atBottom]);

  const style = shown ? ({ ["--tt-accent" as never]: colorOf(shown) }) : undefined;
  const cls = "tooltip" + (idea ? " show" : "") + (pos ? " at-bottom" : "");
  const src = shown ? sourceLabel(shown.source) : null;

  return (
    <div id="tooltip" className={cls} style={style} aria-hidden="true">
      {shown && (
        <>
          <div className="tt-meta">
            <span className="tt-score"><i className="heat-dot" />Score {heuristicScore(shown.score, votes)}</span>
            {src && <span>{src}</span>}
          </div>
          <div className="tt-title">{shown.title}</div>
          {shown.hook && <div className="tt-hook">{shown.hook}</div>}
          <div className="tt-tags">
            {canonTags(shown.tags).map((t) => <span key={t}>{t}</span>)}
          </div>
        </>
      )}
    </div>
  );
}
