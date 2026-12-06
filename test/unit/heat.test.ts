import { test } from "node:test";
import assert from "node:assert/strict";
import { heatRGB, heatColor, scoreToHeat, heatGradientCss, HEAT_STOPS } from "../../src/heat.ts";

test("ramp endpoints are ember (cool) and blue (hot)", () => {
  const [r0, , b0] = heatRGB(0);
  const [r1, , b1] = heatRGB(1);
  assert.ok(r0 > b0, "coolest idea is red-dominant");
  assert.ok(b1 > r1, "hottest idea is blue-dominant");
});

test("ramp never passes through green (the old rainbow did)", () => {
  for (let i = 0; i <= 100; i++) {
    const [r, g, b] = heatRGB(i / 100);
    assert.ok(g <= Math.max(r, b), `p=${i / 100} is green-dominant: ${r},${g},${b}`);
  }
});

test("blue share rises monotonically with heat", () => {
  let prev = -Infinity;
  for (let i = 0; i <= 50; i++) {
    const [r, , b] = heatRGB(i / 50);
    const blueness = b - r;
    assert.ok(blueness >= prev - 1e-9, `not monotonic at p=${i / 50}`);
    prev = blueness;
  }
});

test("out-of-range and non-finite input clamps instead of throwing", () => {
  assert.deepEqual(heatRGB(-3), heatRGB(0));
  assert.deepEqual(heatRGB(7), heatRGB(1));
  assert.deepEqual(heatRGB(Number.NaN), heatRGB(0.5));
  for (const c of [heatRGB(0.33), heatRGB(0.71)]) for (const v of c) assert.ok(Number.isInteger(v) && v >= 0 && v <= 255);
});

test("heatColor emits rgb() when opaque and rgba() with alpha", () => {
  assert.match(heatColor(0.5), /^rgb\(\d+, \d+, \d+\)$/);
  assert.match(heatColor(0.5, 0.14), /^rgba\(\d+, \d+, \d+, 0\.14\)$/);
});

test("scoreToHeat maps the 50–80 band onto 0–1 and clamps", () => {
  assert.equal(scoreToHeat(50), 0);
  assert.equal(scoreToHeat(80), 1);
  assert.equal(scoreToHeat(65), 0.5);
  assert.equal(scoreToHeat(20), 0);
  assert.equal(scoreToHeat(99), 1);
  assert.equal(scoreToHeat(Number.NaN), scoreToHeat(60));
});

test("legend gradient is built from every stop", () => {
  const css = heatGradientCss();
  assert.ok(css.startsWith("linear-gradient(90deg"));
  assert.equal(css.match(/rgb\(/g)?.length, HEAT_STOPS.length);
});
