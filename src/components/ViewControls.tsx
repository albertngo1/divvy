import Icon from "./Icon";

interface Props {
  helpOpen: boolean;
  onToggleHelp: () => void;
  onZoom: (factor: number) => void;
  onPan: (dx: number, dy: number) => void;
  onReset: () => void;
}

// Rows for the keyboard/mouse legend
const LEGEND: [string, string][] = [
  ["Scroll or pinch", "Zoom in and out"],
  ["Drag", "Pan around"],
  ["W A S D or arrows", "Pan around"],
  ["Click a bubble", "Open its plan"],
  ["/", "Search"],
  ["Esc", "Close the top layer, then clear filters"],
  ["Divvy wordmark", "What this is"],
];

const PAN = 160; // screen px per nudge

export default function ViewControls({ helpOpen, onToggleHelp, onZoom, onPan, onReset }: Props) {
  return (
    <div className="viewctl" role="group" aria-label="View controls">
      {helpOpen && (
        <div className="vc-legend" role="dialog" aria-label="Controls">
          <div className="vc-legend-head">Controls</div>
          {LEGEND.map(([k, v]) => (
            <div className="vc-legend-row" key={k}>
              <kbd>{k}</kbd><span>{v}</span>
            </div>
          ))}
        </div>
      )}

      <div className="vc-pad">
        <button className="vc-btn vc-up" aria-label="Pan up" title="Pan up" onClick={() => onPan(0, PAN)}><Icon name="up" /></button>
        <button className="vc-btn vc-left" aria-label="Pan left" title="Pan left" onClick={() => onPan(PAN, 0)}><Icon name="left" /></button>
        <button className="vc-btn vc-right" aria-label="Pan right" title="Pan right" onClick={() => onPan(-PAN, 0)}><Icon name="right" /></button>
        <button className="vc-btn vc-down" aria-label="Pan down" title="Pan down" onClick={() => onPan(0, -PAN)}><Icon name="down" /></button>
        <button className="vc-btn vc-fit" aria-label="Fit the whole cloud" title="Fit the whole cloud" onClick={onReset}><Icon name="fit" /></button>
      </div>

      <div className="vc-zoom">
        <button className="vc-btn" aria-label="Zoom in" title="Zoom in" onClick={() => onZoom(1.4)}><Icon name="plus" /></button>
        <button className="vc-btn" aria-label="Zoom out" title="Zoom out" onClick={() => onZoom(1 / 1.4)}><Icon name="minus" /></button>
        <button
          className={"vc-btn vc-help" + (helpOpen ? " on" : "")}
          aria-label="Show controls" title="Show controls" aria-pressed={helpOpen}
          onClick={onToggleHelp}
        >?</button>
      </div>
    </div>
  );
}
