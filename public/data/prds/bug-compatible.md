## Overview
A single-player roguelike for anyone who has shipped an API. You run the platform team of a fictional OS, Plinth, for ten releases (about twenty minutes). Score: users who actually upgrade, minus cruft and security incidents. Hyrum's Law as a game: with enough users, every observable behavior, bugs included, is somebody's dependency.

## Problem
Platform maintenance is high drama that nobody has made playable. The lore is wonderful: an OS that noticed SimCity running and stopped freeing memory right away because the game read freed memory; version lies; a hard-coded check for one terminal program inside a process-launch API. Dev tycoons simulate hiring and marketing, not the real tension: you can't fix anything without breaking someone, and you can't see who until you ship.

## How it works
- The OS is ~12 API drawers (heap, paths, version query, timers, error strings), each with hidden quirks.
- ~40 generated apps (TAXMAN.EXE, FAXIT.EXE) secretly depend on 0-3 quirks each. User segments upgrade only if every app they run still works.
- Each release has four phases:
  1. **Plan**: spend dev points on fixes, features, or GREASE: randomize an unspecified behavior (as Go does with map order) so no future app can lean on it, breaking today's dependents.
  2. **Lab**: six test runs, each a beta config plus up to six apps. The lab says which apps broke, never why. Pinning which fix broke which app is a group-testing puzzle.
  3. **Ship**: adoption resolves; broken apps send angry letters.
  4. **Shim**: stick exceptions on drawers (if exe is TAXMAN.EXE, keep the old behavior). Every shim lengthens the boot bar.
- Exploitable quirks draw attacks. A shim that keeps one alive for one program becomes the exploit: malware renames itself TAXMAN.EXE. Break the app or keep the hole.

## Technical approach
- TypeScript + Vite, plain DOM styled as a 90s desktop. Seeded PRNG, so runs share as seed strings.
- Data model: Quirk {drawer, exploitable, perfCost}, App {exe, deps[], segment, share, born}, Shim {exe, quirk}. An app breaks when a dep is fixed or greased and no shim covers it.
- ~30 quirk archetypes modeled on real compatibility shims (version lie, heap padding, path length, case folding, timer granularity).
- Apps only depend on behaviors that existed when they were born, so old quirks gather dependents and the OS ossifies without scripting.
- The hard part: a lab that feels like deduction, not paperwork. A brute-force solver (12 fixes by 40 apps is small) checks every generated release: a good lab plan must pin each breakage within budget, and guessing must not. Trivial or unsolvable seeds get rerolled.

## v1 scope (humiliatingly small)
- 5 releases, 20 apps, 10 quirks, 3 segments
- Plan, Lab, Ship, Shim loop in plain DOM
- One scripted impersonation attack in release 4
- Final score screen

## Out of scope (for now)
- Daily-seed leaderboard, GREASE, art and sound, Steam build, campaign, mobile layout

## Risks & unknowns
- The lab could feel like a spreadsheet; keep batches small and draw a string from app to drawer the moment a dependency is proven.
- Never fixing anything must not be a winning strategy; unpatched exploitable quirks have to cost more than shims.
- Real anecdotes are flavor only; everything in-game is invented.

## Done means
- A stranger finishes a 5-release run in under 20 minutes after a one-screen tutorial.
- The solver confirms 100 random seeds are solvable within the lab budget and none without the lab.
- At least one playtester reacts out loud to the impersonation attack.
