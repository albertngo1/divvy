import { useMemo, useState } from "react";
import type { Idea } from "../types";
import { consolidatedTags } from "../tags.ts";
import Icon from "./Icon";

interface Props {
  ideas: Idea[];
  activeTags: Set<string>;
  onToggle: (tag: string) => void;
  onClear: () => void;
}

export default function TagFilter({ ideas, activeTags, onToggle, onClear }: Props) {
  const [open, setOpen] = useState(false);

  const tags = useMemo(() => consolidatedTags(ideas.map((d) => d.tags || [])), [ideas]);

  return (
    <aside id="tagfilter" className={"tagfilter" + (open ? "" : " collapsed")} aria-label="Filter by tag">
      <div className="tf-head" id="tf-head">
        <button className="tf-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="tagfilter-list">
          <span>Filter by tag</span>
          {activeTags.size > 0 && <span className="tf-count">{activeTags.size} on</span>}
          <Icon name="chevron" size={14} className="chev" />
        </button>
        {activeTags.size > 0 && (
          <button id="tf-clear" className="tf-clear" onClick={onClear}>Clear</button>
        )}
      </div>
      <div id="tagfilter-list" className="tf-list" role="group" aria-label="Tags">
        {tags.map(({ t, n }) => (
          <button
            key={t}
            className={"tp" + (activeTags.has(t) ? " on" : "")}
            data-tag={t}
            aria-pressed={activeTags.has(t)}
            onClick={() => onToggle(t)}
          >
            {t}<span className="n">{n}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}
