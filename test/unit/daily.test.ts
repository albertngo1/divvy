import { test } from "node:test";
import assert from "node:assert/strict";
import { pickDaily, todayKey } from "../../src/daily.ts";
import type { Idea } from "../../src/types.ts";

const ideas: Idea[] = Array.from({ length: 40 }, (_, i) => ({
  slug: `i${i}`, title: `Idea ${i}`, hook: "", tags: [], score: 40 + i, source: "hn",
  created: i >= 36 ? "2026-10-15" : "2026-09-01",
}));

test("todayKey is local YYYY-MM-DD", () => {
  assert.equal(todayKey(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
});

test("same day gives the same five, all different ideas", () => {
  const a = pickDaily(ideas, {}, new Set(), "2026-10-15", "2026-12-06");
  const b = pickDaily(ideas, {}, new Set(), "2026-10-15", "2026-12-06");
  assert.deepEqual(a.map((p) => p.idea.slug), b.map((p) => p.idea.slug));
  assert.equal(a.length, 5);
  assert.equal(new Set(a.map((p) => p.idea.slug)).size, 5);
  assert.deepEqual(a.map((p) => p.kind), ["fresh", "fresh", "hot", "hot", "wild"]);
});

test("fresh picks come from the newest scan", () => {
  const picks = pickDaily(ideas, {}, new Set(), "2026-10-15", "2026-12-06");
  for (const p of picks.filter((x) => x.kind === "fresh")) assert.equal(p.idea.created, "2026-10-15");
});

test("a scan that added one idea shares the fresh spots with the scan before it", () => {
  const thin = [...ideas, { ...ideas[0], slug: "new", created: "2026-10-16" }];
  const fresh = pickDaily(thin, {}, new Set(), "2026-10-16", "2026-12-06").filter((p) => p.kind === "fresh");
  assert.deepEqual(fresh.map((p) => p.idea.created), ["2026-10-16", "2026-10-15"]);
});

test("prefers ideas this browser hasn't opened", () => {
  const seen = new Set(["i36", "i37"]);
  const picks = pickDaily(ideas, {}, seen, "2026-10-15", "2026-12-06");
  const fresh = picks.filter((p) => p.kind === "fresh").map((p) => p.idea.slug);
  assert.ok(fresh.every((s) => !seen.has(s)), `fresh picks reused seen ideas: ${fresh}`);
});

test("small or empty clouds don't break it", () => {
  assert.deepEqual(pickDaily([], {}, new Set(), ""), []);
  assert.equal(pickDaily(ideas.slice(0, 3), {}, new Set(), "", "2026-12-06").length, 3);
});
