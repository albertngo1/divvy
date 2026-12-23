// The vote endpoints against a made-up database. No Cloudflare, no network.
import { test } from "node:test";
import assert from "node:assert/strict";
import { onRequestGet } from "../../functions/api/votes.ts";

test("a database that is down is an error, not a cloud without votes", async () => {
  const DB = { prepare() { throw new Error("down"); } };
  const r = await onRequestGet({ request: new Request("https://example.test/api/votes"), env: { DB } as never });
  assert.equal(r.status, 500);
});
