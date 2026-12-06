import type { Idea } from "../types";
import type { DailyPick, DailyKind } from "../daily";
import Icon from "./Icon";
import { useDialogFocus } from "./useDialogFocus";

const KIND_LABEL: Record<DailyKind, string> = { fresh: "New", hot: "Hot", wild: "Wildcard" };

interface Props {
  open: boolean;
  picks: DailyPick[];
  total: number;
  onOpenIdea: (d: Idea) => void;
  onClose: () => void;
}

// "Today" spotlight — a humane entry point into the cloud. Shows a small, finite handful so
// arriving doesn't mean facing every dot at once. Opens once a day automatically; reopenable
// from the Today button.
export default function Daily({ open, picks, total, onOpenIdea, onClose }: Props) {
  const cardRef = useDialogFocus<HTMLDivElement>(open);
  if (!picks.length) return null;

  return (
    <div className={"overlay daily-overlay" + (open ? " open" : "")} onClick={onClose} aria-hidden={!open}>
      <div
        ref={cardRef} tabIndex={-1} className="dialog daily-card" role="dialog" aria-modal="true" aria-labelledby="daily-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="dialog-close" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
        <h2 id="daily-title" className="dialog-title">Start here</h2>
        <p className="dialog-lead">
          {total} ideas so far. Here are {picks.length} to start with today: a couple of new ones, a couple
          running hot, and a wildcard.
        </p>
        <ul className="daily-list">
          {picks.map(({ idea, kind }) => (
            <li key={idea.slug}>
              <button className="daily-row" onClick={() => { onOpenIdea(idea); onClose(); }}>
                <span className={"daily-kind k-" + kind}>{KIND_LABEL[kind]}</span>
                <span className="daily-body">
                  <span className="daily-name">{idea.title}</span>
                  <span className="daily-hook">{idea.hook}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="dialog-foot">
          <button className="text-btn" onClick={onClose}>Explore the whole cloud</button>
          <span className="dialog-note">New picks tomorrow</span>
        </div>
      </div>
    </div>
  );
}
