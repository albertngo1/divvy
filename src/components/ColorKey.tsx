import { heatGradientCss } from "../heat.ts";

export default function ColorKey() {
  return (
    <div id="legend" className="legend" role="img" aria-label="Color shows heat, from cooler ember-red to hotter blue">
      <span className="legend-cap">Color shows heat: AI score plus votes</span>
      <span className="score-bar" style={{ background: heatGradientCss() }} />
      <span className="legend-ends"><span>cooler</span><span>hotter</span></span>
    </div>
  );
}
