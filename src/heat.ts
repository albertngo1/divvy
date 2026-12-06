// Heat → color. Divvy colors every idea by its "heat" rank (AI score + votes), and the
// cloud is drawn as a star chart, so the ramp follows stellar temperature: the coolest
// ideas glow ember-red like an M-class star, the middle of the pack burns white, and the
// hottest run blue. Orange↔blue is also a colorblind-safe pairing, unlike the old
// red→yellow→green→blue rainbow, and green never meant anything here.
//
// p is a rank fraction in [0, 1] (0 = coolest idea, 1 = hottest).

export type RGB = [number, number, number];

const STOPS: [number, RGB][] = [
  [0.0, [255, 104, 64]],   // M — ember
  [0.22, [255, 150, 84]],  // K — orange
  [0.45, [255, 212, 160]], // G — gold-white
  [0.62, [246, 242, 236]], // F — white
  [0.8, [178, 200, 255]],  // A — blue-white
  [1.0, [112, 152, 255]],  // B — blue
];

export const HEAT_STOPS = STOPS;

const clamp01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0.5);

export function heatRGB(p: number): RGB {
  const t = clamp01(p);
  for (let i = 1; i < STOPS.length; i++) {
    const [p1, c1] = STOPS[i];
    if (t <= p1) {
      const [p0, c0] = STOPS[i - 1];
      const f = (t - p0) / (p1 - p0 || 1);
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * f),
        Math.round(c0[1] + (c1[1] - c0[1]) * f),
        Math.round(c0[2] + (c1[2] - c0[2]) * f),
      ];
    }
  }
  return STOPS[STOPS.length - 1][1];
}

export function heatColor(p: number, alpha = 1): string {
  const [r, g, b] = heatRGB(p);
  return alpha >= 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${+alpha.toFixed(3)})`;
}

// Before the cloud has ranked everything (first paint, list views), estimate the rank
// from the raw AI score. Scores cluster in 50–80, so map that band onto the ramp.
export function scoreToHeat(score: number): number {
  const s = Number.isFinite(score) ? score : 60;
  return clamp01((s - 50) / 30);
}

// CSS gradient for the legend, built from the same stops so the key can't drift.
export function heatGradientCss(): string {
  return `linear-gradient(90deg, ${STOPS.map(([p, c]) => `rgb(${c.join(",")}) ${Math.round(p * 100)}%`).join(", ")})`;
}
