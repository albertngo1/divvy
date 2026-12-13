# Divvy

Divvy is a shared cloud of project ideas for a small group of friends. A scanner reads public feeds and news on a timer, has Claude turn what it finds into weekend-project, video-game and party-game ideas with a PRD for each, and adds them to the cloud. Friends browse it together in real time and vote ideas up or down.

Live site: https://divvy-9ol.pages.dev/

## Run it locally

```bash
npm install
npm run dev        # local dev server (HMR)
npm run build      # type-check + build to dist/
npm run preview    # serve the production build
npm test           # unit tests (node --test) + a Playwright smoke test against the built site
```

`npm test` needs no network: the smoke test serves `dist/` locally and blocks every other request. It drives Playwright's cached Chromium; if that's missing, run `npx playwright-core install chromium-headless-shell` once.

Votes and presence need the deployed Functions and Worker. On a bare local build they turn into no-ops: counts show 0 and you see no other cursors.

## Stack

- React + TypeScript + Vite front end in `src/`.
- The cloud is a d3 force layout drawn on a single `<canvas>` by `src/cloud.ts`, styled as a star chart: each galaxy's sun is a four-point star with its name set in italic beneath it. Canvas keeps it smooth as the idea count grows. Clicks use canvas hit-testing, and the render loop stops (0 fps) when nothing is moving. Everything else (controls, search results, tag dropdown, PRD panel, tooltip, scoreboard) is React.
- Type: Newsreader (names, titles, the plans) and Atkinson Hyperlegible Next (controls, numbers, bubble titles), from Google Fonts.
- Cloudflare Pages for hosting, with Pages Functions (`functions/api/*`) for the API.
- D1 (serverless SQLite) for votes and view counts.
- A Durable Object Worker (`realtime/`) for live presence over WebSockets.

## Using the cloud

- **Galaxies.** Ideas cluster by domain (games, data viz, dev & ops, AI & ML, and so on). Each domain has a labeled sun in the middle. Its ideas orbit in a ring with a gap around the sun, and a faint spoke links each idea to it.
- **Color is heat.** Heat is the AI score plus votes, with each vote worth 5 points (`src/score.ts`). Ideas are ranked by heat so the whole color range gets used, since raw AI scores cluster high. The ramp follows star temperatures (`src/heat.ts`): the coolest ideas are ember-red, the middle of the pack is white, the hottest are blue. Color means heat and nothing else in the UI. Upvotes also grow a bubble; downvotes shrink it.
- **Navigation.** Scroll or drag to pan and zoom, or use WASD, the arrow keys, or the on-screen controls at bottom right. The `?` button shows a keyboard and mouse legend. There is also a multi-select tag filter (vocabulary in `src/tags.ts`) and a scoreboard of top ideas with view counts.
- **Search.** Typing dims non-matches in the cloud and lists the best few under the field (`src/search.ts`); arrow keys and Enter open one, so every idea is reachable from the keyboard. `/` jumps to search from anywhere. Esc closes the topmost layer (Today, About, the legend, search results, the idea panel), then clears filters (`src/escape.ts`).
- **Today.** Once a day the app opens a small mixed set of picks (fresh, hot, wildcard) so you don't start from a wall of dots. The set is fixed per calendar day and prefers ideas you haven't opened. Reopen it from the Today button.
- **Deep links.** `?idea=<slug>` opens that idea's panel. The copy link button in the panel gives you that URL.

## Votes and views (D1)

- `functions/api/votes.ts`: GET returns all counts, view counts and your own votes.
- `functions/api/vote.ts`: POST `{slug, dir}` casts a vote. Voting the same direction again clears it.
- `functions/api/view.ts`: POST `{slug}` adds one to an idea's view count.

Votes are signed rows in `vote_rows(slug, voter, val)`, and `count = SUM(val)`, so a count can go negative. The voter is an anonymous `divvy_uid` httpOnly cookie. That makes votes idempotent per browser and keeps the client from inflating counts. The `vote_rows` and `views` tables create themselves on first request; `db/schema.sql` is for reference only.

One-time setup, with an authenticated `wrangler`:

```bash
npx wrangler d1 create divvy            # paste database_id into wrangler.toml
# tables self-bootstrap; no seed needed
```

The D1 binding (`DB`) is in `wrangler.toml`.

## Realtime presence (`realtime/`)

A separate `divvy-realtime` Worker hosts a `PresenceRoom` Durable Object, using the WebSocket Hibernation API. It relays live cursors, join and leave events, and vote broadcasts. `functions/api/room.ts` routes the WebSocket upgrade at `/api/room` to the Durable Object, which is bound to the Pages project as `ROOM`. The client (`src/presence.ts`) reconnects with backoff and does nothing if the Worker isn't deployed.

You can't define a Durable Object inside a Pages project, so it lives in its own Worker. One-time setup:

```bash
cd realtime && npm install && npx wrangler deploy   # deploys divvy-realtime + PresenceRoom
```

The binding (`ROOM` → `divvy-realtime` / `PresenceRoom`) is in the root `wrangler.toml`.

## Scanner

`scanner/run.sh` runs three generators in a row, then commits and pushes once if `public/data/` changed. Any generator can fail without blocking the others' commit. All three write to `public/data/ideas.json` and `public/data/prds/<slug>.md`, and share helpers in `scanner/lib.mjs`.

1. **Feed scan** (`scanner/scan.mjs`). Picks a random subset (default 4, `DIVVY_SOURCES`) of six feeds: Hacker News, Lobsters, trending GitHub repos, popular Steam games, Product Hunt, and recent arXiv (cs.HC, cs.GR). The random pick keeps one feed from shaping every run. It then asks Claude for `DIVVY_N` ideas (default 3) with PRDs.
2. **Problem hunter** (`scanner/problems.mjs`). Reads news (Google News top stories and problem-keyword searches, Techmeme, BBC, NPR), picks out concrete real-world problems from the headlines, and pitches a buildable fix for each. Default 4 per run (`DIVVY_PROBLEMS_N`). Ideas get `source: "news"`.
3. **Party games** (`scanner/party.mjs`). Starts `DIVVY_PARTY_AGENTS` Claude agents in parallel (default 3; `run.sh` uses 1). Each gets a different theme, such as hidden-role imposter games or no-talking synchrony games, and returns `DIVVY_PARTY_N` ideas (default 2). These are games for one room: a shared host TV plus each player's phone as a private controller. Two hard rules: per-phone privacy must matter to the game, and v1 must be tiny. Ideas get `source: "party"`.

Details:

- Generators call `claude -p --model claude-opus-5-5 --effort max`. Both are pinned in `scanner/lib.mjs`; override them with `DIVVY_MODEL` and `DIVVY_EFFORT`. Each call may take up to 90 minutes (`DIVVY_TIMEOUT_MS`).
- `DIVVY_NO_PUSH=1` makes `run.sh` commit without pushing. A push publishes the site, so use it to review a batch first.
- A reply that isn't valid JSON is asked for once more before the batch is dropped.
- Scores follow a strict rubric that asks the model to spread them out. Tags come from a fixed vocabulary matched to the galaxy domains.
- `DIVVY_DRY=1` calls the agents but writes nothing.
- Auth comes from `CLAUDE_CODE_OAUTH_TOKEN`, read from `~/.config/claude/claude-token.txt` with all whitespace stripped.
- `scanner/overnight-burst.sh` runs the feed scan in small batches until the cloud reaches a target count.

### Novelty gate

Each candidate idea goes through two duplicate checks:

1. Exact title match (`normTitle` in `lib.mjs`). Free, and catches literal repeats.
2. Semantic match. The candidate (`title + hook + first 200 words of PRD`) is embedded with all-MiniLM-L6-v2, running locally through `@xenova/transformers`. It is rejected if its cosine similarity to any existing idea is 0.82 or higher (`DIVVY_NOVELTY_MAX`).

The 0.82 threshold was measured on the earlier 2,593-idea corpus (3,360,528 pairs). That corpus was wiped in October 2026 to re-seed on Opus 5.5 and is kept at the git tag `pre-opus55-reset`.

| cosine | pairs | ideas with such a neighbour |
|---|---|---|
| >= 0.95 | 0 | 0 (0.00%) |
| >= 0.90 | 0 | 0 (0.00%) |
| >= 0.85 | 90 | 103 (3.97%) |
| >= 0.82 | 377 | 339 (13.07%) |
| >= 0.80 | 788 | 545 (21.02%) |
| >= 0.75 | 3,618 | 1,188 (45.82%) |

Nearest-neighbour cosine per idea was p50 0.742, p90 0.828, p99 0.870, max 0.897. No idea was a verbatim clone, but the tail was dense.

Duplicates were almost all party games. Of the 788 pairs at 0.80 or above, 740 were party vs party, 48 were non-party vs non-party, and none crossed between the two. Party ideas had a median nearest neighbour of 0.776 (475 of 1,482 had a twin at 0.80 or above). Everything else had 0.640 (70 of 1,111).

0.82 is the knee. In hand-checked random pairs, about half of the `[0.795, 0.815)` band were different ideas. About 85% of `[0.820, 0.835)` were the same idea renamed: *Footsie*/*Footsies*, *Duty Free*/*Wave Through*, *Mixup*/*Hitstop*, *Face Out*/*Outward*. Re-run the measurement with `node scanner/embed-corpus.mjs --all --report`.

The same embeddings pick what the model is told to avoid. The old prompt showed 300 random existing titles. Now `scan.mjs` and `problems.mjs` embed the run's feed digest, and `party.mjs` embeds each agent's theme. The `DIVVY_AVOID_K` nearest existing ideas (default 40) go into the prompt with their hooks. Same token budget, but aimed at the area the model is about to write in.

`scanner/embed-corpus.mjs` builds the index into `public/data/embeddings.{bin,json}` (raw Float32 vectors plus a slug list, about 4MB at 2.6k ideas). Both files are gitignored. They are a local cache you can rebuild, and committing them would add about 4MB to every scanner commit. `run.sh` updates the index incrementally (about 1s) before each run. `--all` rebuilds it from scratch (about 2 minutes for 2.6k ideas). Model weights (about 90MB) live in `~/.cache/huggingface`, not in the repo.

If anything in this path fails (missing or corrupt index, missing package, model that won't load), it logs one line, turns the gate off, and falls back to exact-title dedup plus the old random avoid-list. The generators still run and still commit. Set `DIVVY_NO_EMBED=1` to test that path.

### Timer

`run.sh` is wired to the `com.divvy-scanner` LaunchAgent: every 3 hours, with `DIVVY_N=3`. The plist is at `~/Library/LaunchAgents/com.divvy-scanner.plist`.

**The timer has been stopped since 2026-08-16** (`launchctl bootout`, then `launchctl disable gui/501/com.divvy-scanner`, so it stays off across logins). The scanner still works when run by hand with `scanner/run.sh` or `scanner/overnight-burst.sh`. To turn the timer back on:

```sh
launchctl enable gui/501/com.divvy-scanner
launchctl bootstrap gui/501 ~/Library/LaunchAgents/com.divvy-scanner.plist
```

## Deploy (Cloudflare Pages)

The Pages project is connected to this repo with build command `npm run build` and output directory `dist`. Every push to `main`, including the scanner's commits, builds and deploys. `wrangler.toml` holds the D1 and Durable Object bindings. `public/_headers` sets `Cache-Control: no-cache` so a new deploy shows up on a normal refresh.
