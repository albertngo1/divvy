import { test } from "node:test";
import assert from "node:assert/strict";
import { escapeTarget, type EscapeState } from "../../src/escape.ts";

const none: EscapeState = { daily: false, about: false, help: false, results: false, panel: false, filtered: false };

test("nothing open, nothing filtered: Escape does nothing", () => {
  assert.equal(escapeTarget(none), null);
});

test("closes the topmost layer first, one per press", () => {
  const all: EscapeState = { daily: true, about: true, help: true, results: true, panel: true, filtered: true };
  const order: string[] = [];
  let s = { ...all };
  for (let t = escapeTarget(s); t; t = escapeTarget(s)) {
    order.push(t);
    if (t === "filters") s.filtered = false; else (s as Record<string, boolean>)[t] = false;
  }
  assert.deepEqual(order, ["daily", "about", "help", "results", "panel", "filters"]);
});

test("an open panel is closed before filters are cleared", () => {
  assert.equal(escapeTarget({ ...none, panel: true, filtered: true }), "panel");
  assert.equal(escapeTarget({ ...none, filtered: true }), "filters");
});
