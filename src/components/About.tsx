import Icon from "./Icon";
import { useDialogFocus } from "./useDialogFocus";

// App-level "what is this", opened from the wordmark.
export default function About({ open, onClose }: { open: boolean; onClose: () => void }) {
  const cardRef = useDialogFocus<HTMLDivElement>(open);
  return (
    <div className={"overlay about-overlay" + (open ? " open" : "")} onClick={onClose} aria-hidden={!open}>
      <div
        ref={cardRef} tabIndex={-1} className="dialog about-card" role="dialog" aria-modal="true" aria-labelledby="about-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="dialog-close" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
        <h2 id="about-title" className="dialog-title">Divvy</h2>
        <p className="dialog-lead">A shared sky of things worth building.</p>
        <p>
          A scanner reads public feeds (Hacker News, Lobsters, GitHub trending, Steam, Product Hunt,
          new arXiv papers) and the day's news. Claude turns what it finds into weekend projects,
          video games and party games, and writes a one-page plan for each: the problem, how it
          works, the smallest first version, and what "done" means.
        </p>
        <p>
          Ideas gather into <b>galaxies</b> by subject, each around a named sun. Color is
          <b> heat</b>: the AI's score plus everyone's votes. The coolest ideas glow ember-red,
          the middle of the pack burns white, and the hottest run blue, like star temperatures.
        </p>
        <p>
          It's built to be explored with friends in <b>real time</b>. You see each other's cursors
          and votes as they happen.
        </p>
      </div>
    </div>
  );
}
