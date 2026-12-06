import { test } from "node:test";
import assert from "node:assert/strict";
import { matchesQuery, matchesTags, isVisible, searchIdeas, normQuery } from "../../src/search.ts";
import type { Idea } from "../../src/types.ts";

const idea = (slug: string, title: string, hook: string, tags: string[], score = 60): Idea =>
  ({ slug, title, hook, tags, score, source: "hn", created: "2026-10-01" });

const IDEAS = [
  idea("a", "Phone Booth", "A party game", ["party"], 60),
  idea("b", "Microphone Duel", "Sing against your friends", ["audio", "party-game"], 70),
  idea("c", "Ledger", "Track expenses on your phone", ["finance"], 80),
  idea("d", "Quiet Garden", "Ambient toy", ["ambient", "steam"], 55),
];

test("normQuery trims and lowercases", () => {
  assert.equal(normQuery("  PhOnE "), "phone");
  assert.equal(normQuery(""), "");
});

test("matchesQuery checks title, hook and canonical tags, case-insensitively", () => {
  assert.ok(matchesQuery(IDEAS[0], "BOOTH"));
  assert.ok(matchesQuery(IDEAS[2], "expenses"));
  assert.ok(matchesQuery(IDEAS[1], "party"), "party-game canonicalises to party");
  assert.ok(!matchesQuery(IDEAS[3], "steam"), "source tags are dropped from search");
  assert.ok(matchesQuery(IDEAS[3], "   "), "blank query matches everything");
});

test("matchesTags is an OR over the active set; empty set passes all", () => {
  assert.ok(matchesTags(IDEAS[0], new Set()));
  assert.ok(matchesTags(IDEAS[1], new Set(["finance", "party"])));
  assert.ok(!matchesTags(IDEAS[2], new Set(["party"])));
});

test("isVisible needs both the tag filter and the query", () => {
  assert.ok(isVisible(IDEAS[1], "micro", new Set(["party"])));
  assert.ok(!isVisible(IDEAS[2], "phone", new Set(["party"])));
});

test("searchIdeas ranks title-prefix, then title, then tag, then hook hits", () => {
  const got = searchIdeas(IDEAS, "phone").map((d) => d.slug);
  assert.deepEqual(got, ["a", "b", "c"]);
});

test("searchIdeas breaks ties by score and honours limit and tags", () => {
  assert.deepEqual(searchIdeas(IDEAS, "party").map((d) => d.slug), ["b", "a"]);
  assert.equal(searchIdeas(IDEAS, "phone", new Set(), 1).length, 1);
  assert.deepEqual(searchIdeas(IDEAS, "phone", new Set(["finance"])).map((d) => d.slug), ["c"]);
  assert.deepEqual(searchIdeas(IDEAS, "  "), []);
  assert.deepEqual(searchIdeas(IDEAS, "zzzqqq"), []);
});
