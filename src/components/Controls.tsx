import { useEffect, useState } from "react";
import type { Idea } from "../types";
import Icon from "./Icon";

interface Props {
  search: string;
  onSearch: (v: string) => void;
  onRandom: () => void;
  onToday: () => void;
  results: Idea[];          // top matches, ranked (search.ts)
  matchCount: number;       // every idea that passes the current filters
  showResults: boolean;
  onPick: (d: Idea) => void;
  onResultsOpen: (open: boolean) => void;
}

// Search + the two "where do I start" buttons. Typing lights matches in the cloud AND lists
// the best few under the field, so search leads somewhere (and is the keyboard route to
// any idea: ↓/↑ to move, Enter to open).
export default function Controls({ search, onSearch, onRandom, onToday, results, matchCount, showResults, onPick, onResultsOpen }: Props) {
  const [active, setActive] = useState(0);
  useEffect(() => { setActive(0); }, [search]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!results.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); onResultsOpen(true); setActive((i) => (i + 1) % results.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (i - 1 + results.length) % results.length); }
    else if (e.key === "Enter" && showResults) { e.preventDefault(); onPick(results[Math.min(active, results.length - 1)]); }
  };

  const q = search.trim();
  return (
    <div id="controls" className="controls">
      <div className={"search-wrap" + (showResults ? " has-results" : "")}>
        <Icon name="search" className="search-icon" />
        <input
          id="search" className="search" type="search" autoComplete="off" spellCheck={false}
          placeholder="Search ideas"
          aria-label="Search ideas"
          role="combobox" aria-expanded={showResults} aria-controls="search-results" aria-autocomplete="list"
          aria-activedescendant={showResults && results.length ? `sr-${results[active]?.slug}` : undefined}
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          onFocus={() => q && onResultsOpen(true)}
          onBlur={() => onResultsOpen(false)}
          onKeyDown={onKeyDown}
        />
        {search && (
          <button className="search-clear" aria-label="Clear search" onMouseDown={(e) => e.preventDefault()} onClick={() => onSearch("")}>
            <Icon name="close" size={14} />
          </button>
        )}
      </div>
      <button id="today-btn" className="pill-btn today-btn" aria-label="Today's picks" title="Today's picks: five places to start" onClick={onToday}>
        <Icon name="sparkle" className="today-glyph" /><span className="btn-label">Today</span>
      </button>
      <button id="random-btn" className="pill-btn random-btn" aria-label="Open a random idea" title="Open a random idea" onClick={onRandom}>
        <Icon name="dice" /><span className="btn-label">Random</span>
      </button>

      {showResults && (
        <div id="search-results" className="results" role="listbox" aria-label="Matching ideas">
          {results.length ? (
            <>
              {results.map((d, i) => (
                <div
                  key={d.slug} id={`sr-${d.slug}`} role="option" aria-selected={i === active}
                  className={"result" + (i === active ? " on" : "")}
                  onMouseDown={(e) => e.preventDefault()}  // keep focus in the field
                  onMouseEnter={() => setActive(i)}
                  onClick={() => onPick(d)}
                >
                  <span className="result-title">{d.title}</span>
                  {d.hook && <span className="result-hook">{d.hook}</span>}
                </div>
              ))}
              <div className="results-foot">
                {matchCount > results.length
                  ? `${matchCount} matches. The rest are lit in the cloud.`
                  : matchCount === 1 ? "1 match" : `${matchCount} matches`}
              </div>
            </>
          ) : (
            <div className="results-empty">
              No ideas match “{q}”. Try a shorter word or a tag name.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
