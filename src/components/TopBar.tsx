import Icon from "./Icon";
import { fmtDate } from "../format.ts";

interface Props { count: number; lastScan: string; onAbout: () => void; }

export default function TopBar({ count, lastScan, onAbout }: Props) {
  return (
    <header className="topbar">
      <h1 className="sr-only">Divvy: project and game ideas, each with a written plan</h1>
      <button className="brand" onClick={onAbout} aria-label="About Divvy">
        <Icon name="sparkle" size={22} className="mark" />
        <span className="brand-text">
          <span className="wordmark">Divvy</span>
          <span className="tagline">Project and game ideas, each with a written plan</span>
        </span>
      </button>
      <p className="meta">
        <span><b id="idea-count">{count || "No"}</b> {count === 1 ? "idea" : "ideas"}</span>
        {lastScan && <span className="scan-meta">newest <span className="date">{fmtDate(lastScan)}</span></span>}
      </p>
    </header>
  );
}
