## Overview
Toolmark is a CLI and one-page report for anyone running a public server who just ate a layer-7 flood. Point it at an nginx or Caddy access log and it attributes the junk traffic to a specific public attack script on GitHub (DDoS-Ripper, MHDDoS, hulk, slowloris clones), its fork lineage, and the commit range the attacker's copy was cloned from. The name comes from forensic toolmark analysis: matching the scratches on a bullet to one barrel.

## Problem
A small-site operator sees a wall of requests with randomized user agents and writes it off as "a botnet". Many such floods come from free scripts with trending stars, and each leaves fingerprints: a fixed list of 30 to 3,000 user-agent strings, a referer list, and a telltale cache-busting query like `?xkq=91ab`. Knowing the tool tells you what it cannot do (run JavaScript, keep cookies, speak HTTP/2), which points at the cheapest mitigation, and gives abuse desks something concrete. Nobody keeps the reference collection.

## How it works
1. `toolmark ingest` mirrors a seed list of public flood repos and walks every commit, extracting artifacts: user-agent literals and `useragent*.txt` files, referer lists, query templates, header names.
2. Each (repo, commit) becomes a signature. Identical lists across forks collapse into a lineage tree rooted at the commit that first introduced them.
3. `toolmark scan access.log` finds flood windows (per-minute request rate against a rolling baseline) and collects each window's user-agent multiset, referers and query shapes.
4. It scores every signature and prints a verdict, e.g. "MHDDoS-lineage list, cloned March to July 2023; 412 of 412 UAs present; picks uniform; no JS execution, so a JS challenge drops it."

## Technical approach
Python, `pygit2` for history walks, SQLite for `artifact(id, kind, hash)`, `signature(repo, commit, date)` and `membership(signature, artifact)`. Forks collapse with MinHash LSH (`datasketch`) over user-agent sets.

Scoring is Bayesian. These scripts pick uniformly from their list, so P(observed | list L) is multinomial with p = 1/|L|, and zero if any observed UA is missing from L. With n requests much larger than |L|, absence is evidence too: if a UA added in commit c never shows up in 50,000 draws from a 400-item list, the attacker's copy predates c. The posterior over commits is the date range, the way strata date a fossil. A chi-square test separates tool-uniform picks from real browsers' Zipf-shaped mix, killing false positives on legitimate spikes.

The hard part: lists that come from libraries (Python's `fake-useragent` ships a versioned data file, so date the library release the same way) and hand-edited lists. Report containment and a confidence, never a bare yes.

## v1 scope
- 12 seed repos, no forks
- User-agent and query-template artifacts only
- nginx combined log format
- Terminal verdict plus one HTML page with the posterior-over-commits chart

## Out of scope (for now)
Live blocking, JA4 TLS fingerprints from pcaps, header-order capture, booter-service attribution, any contact with attackers.

## Risks & unknowns
Headless-Chrome floods leave no list fingerprint; Toolmark must say "no match" loudly instead of guessing. Attack repos get deleted, so keep the extracted artifact database, not the code. Publishing signatures may push authors to randomize, a win either way.

## Done means
In an isolated lab on your own hardware, run each of the 12 seed tools at three historical commits against a local nginx. Toolmark names the right tool in at least 33 of 36 runs, its commit range contains the true commit in at least 30, and it reports "no match" on a replay of ordinary browser traffic.
