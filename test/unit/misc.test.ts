import { test } from "node:test";
import assert from "node:assert/strict";
import { sourceLabel } from "../../src/source.ts";
import { fmtDate, plural } from "../../src/format.ts";
import { heuristicScore, VOTE_WEIGHT } from "../../src/score.ts";
import { canonTag, canonTags, consolidatedTags } from "../../src/tags.ts";

test("sourceLabel names known sources and hides unknown keys", () => {
  assert.equal(sourceLabel("news"), "Found in the news");
  assert.equal(sourceLabel("PARTY"), "Party game");
  assert.equal(sourceLabel("hn"), "Sparked by Hacker News");
  assert.equal(sourceLabel("self"), null);
  assert.equal(sourceLabel(""), null);
  assert.equal(sourceLabel(undefined), null);
});

test("fmtDate formats ISO dates and passes anything else through", () => {
  assert.equal(fmtDate("2026-10-15"), "Oct 15, 2026");
  assert.equal(fmtDate("2026-01-03T10:00:00Z"), "Jan 3, 2026");
  assert.equal(fmtDate("someday"), "someday");
  assert.equal(fmtDate(""), "");
});

test("plural", () => {
  assert.equal(plural(1, "view"), "1 view");
  assert.equal(plural(0, "view"), "0 views");
  assert.equal(plural(2, "match", "matches"), "2 matches");
});

test("heuristicScore = AI score + VOTE_WEIGHT per net vote, with a fallback", () => {
  assert.equal(heuristicScore(60, 0), 60);
  assert.equal(heuristicScore(60, 2), 60 + 2 * VOTE_WEIGHT);
  assert.equal(heuristicScore(60, -1), 60 - VOTE_WEIGHT);
  assert.equal(heuristicScore(Number.NaN, 0), 55);
});

test("tags: drop source/medium tags, merge synonyms, dedupe", () => {
  assert.equal(canonTag("steam"), null);
  assert.equal(canonTag(" GameDev "), "game");
  assert.deepEqual(canonTags(["games", "game", "party-game", "hn"]), ["game", "party"]);
});

test("consolidatedTags keeps tags used twice or more, most common first", () => {
  const out = consolidatedTags([["party", "audio"], ["party-game"], ["audio", "solo"], ["party"]]);
  assert.deepEqual(out, [{ t: "party", n: 3 }, { t: "audio", n: 2 }]);
});
