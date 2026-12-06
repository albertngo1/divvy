import { useEffect, useRef, useState } from "react";
import { marked } from "marked";
import type { Idea } from "../types";
import { colorOf, colorAlpha } from "../cloud";
import { canonTags } from "../tags.ts";
import { heuristicScore } from "../score.ts";
import { sourceLabel } from "../source.ts";
import { fmtDate, plural } from "../format.ts";
import Icon from "./Icon";

interface Props {
  idea: Idea | null;
  onClose: () => void;
  onToggleTag: (tag: string) => void;
  activeTags: Set<string>;
  voteCount: number;
  viewCount: number;
  myVote: number; // 1, -1, or 0
  onVote: (slug: string, dir: 1 | -1) => void;
}

export default function IdeaPanel({ idea, onClose, onToggleTag, activeTags, voteCount, viewCount, myVote, onVote }: Props) {
  const [shown, setShown] = useState<Idea | null>(null); // keeps content during slide-out
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(false);
  const [slid, setSlid] = useState(false); // mount the heavy PRD only AFTER the slide, so the
                                            // marked→innerHTML parse doesn't jank the open animation
  const [copied, setCopied] = useState(false);
  const hideTimer = useRef<number>();
  const slidTimer = useRef<number>();
  const reqId = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const copyLink = () => {
    if (!shown) return;
    const url = `${window.location.origin}${window.location.pathname}?idea=${shown.slug}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }).catch(() => {});
  };

  useEffect(() => {
    if (idea) {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      setShown(idea);
      setLoading(true);
      scrollRef.current?.scrollTo({ top: 0 });
      // if the panel is opening fresh, hold the PRD out of the DOM until the slide lands;
      // if it's already open (switching ideas), mount immediately — no slide to protect.
      if (!slid) { if (slidTimer.current) clearTimeout(slidTimer.current); slidTimer.current = window.setTimeout(() => setSlid(true), 360); }
      const id = ++reqId.current;
      window.getSelection?.()?.removeAllRanges();
      fetch(`./data/prds/${idea.slug}.md`, { cache: "no-store" })
        .then((r) => (r.ok ? r.text() : Promise.reject()))
        .then((md) => {
          if (reqId.current !== id) return; // a newer selection won
          setHtml(marked.parse(md.replace(/^\s*#\s+.*\r?\n+/, "")) as string);
          setLoading(false);
        })
        .catch(() => { if (reqId.current === id) { setHtml("<p class='prd-missing'>This idea doesn't have a written plan yet.</p>"); setLoading(false); } });
    } else {
      if (slidTimer.current) clearTimeout(slidTimer.current);
      setSlid(false);
      hideTimer.current = window.setTimeout(() => setShown(null), 340);
    }
    return () => { if (hideTimer.current) clearTimeout(hideTimer.current); };
  }, [idea]);

  const accent = shown ? colorOf(shown) : undefined;
  const style = shown ? ({ ["--accent" as never]: accent, ["--accent-soft" as never]: colorAlpha(shown, 0.14) }) : undefined;
  const src = shown ? sourceLabel(shown.source) : null;
  const score = shown ? heuristicScore(shown.score, voteCount) : 0;

  return (
    <aside id="panel" className={"panel" + (idea ? " open" : "")} style={style} aria-hidden={!idea} aria-labelledby="panel-title">
      <button id="panel-close" className="panel-close" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
      {shown && (
        <div className="panel-scroll" ref={scrollRef}>
          <header className="panel-head">
            {src && <p className="panel-source">{src}</p>}
            <h2 id="panel-title">{shown.title}</h2>
            <p id="panel-hook" className="hook">{shown.hook}</p>
            <dl className="panel-facts">
              <div title={`AI score ${Number.isFinite(shown.score) ? shown.score : "unknown"}, plus 5 per net vote`}>
                <dt>Score</dt><dd className="score"><i className="heat-dot" />{score}</dd>
              </div>
              {shown.created && <div><dt>Added</dt><dd className="date">{fmtDate(shown.created)}</dd></div>}
              <div><dt>Seen</dt><dd>{plural(viewCount, "view")}</dd></div>
            </dl>
            <div id="panel-tags" className="tags" aria-label="Tags (select to filter)">
              {canonTags(shown.tags).map((t) => (
                <button key={t} className={"tag" + (activeTags.has(t) ? " active" : "")} aria-pressed={activeTags.has(t)} onClick={() => onToggleTag(t)}>{t}</button>
              ))}
            </div>
            <div className="panel-actions">
              <div className="votebox" role="group" aria-label="Vote">
                <button
                  className={"votebtn up" + (myVote === 1 ? " on" : "")}
                  onClick={() => onVote(shown.slug, 1)}
                  aria-pressed={myVote === 1} aria-label="Upvote"
                ><Icon name="up" /></button>
                <span className={"votebox-count" + (voteCount > 0 ? " pos" : voteCount < 0 ? " neg" : "")} aria-label={`${voteCount} net votes`}>{voteCount}</span>
                <button
                  className={"votebtn down" + (myVote === -1 ? " on" : "")}
                  onClick={() => onVote(shown.slug, -1)}
                  aria-pressed={myVote === -1} aria-label="Downvote"
                ><Icon name="down" /></button>
              </div>
              <button className={"copylink" + (copied ? " copied" : "")} onClick={copyLink}>
                <Icon name={copied ? "check" : "link"} />{copied ? "Link copied" : "Copy link"}
              </button>
            </div>
          </header>
          <article id="panel-prd" className="prd" aria-busy={loading} style={{ opacity: slid && !loading ? 1 : 0 }} dangerouslySetInnerHTML={{ __html: slid ? html : "" }} />
        </div>
      )}
    </aside>
  );
}
