## Overview

A crooked judging panel for any judged sport on TV (v1: a diving final), for four friends. Each phone is a judge's scorepad, and each judge is secretly from one diver's country and takes the pot if that diver wins.

## Problem

Judged sports are the most argued-about and least interactive thing on TV: a three-second dive, a number, the room yells "robbery." The juicy part is suspicion: the vote-trading accusations at Salt Lake 2002, and the home-country bias Zitzewitz measured on skating and ski-jumping panels (2006). Real panels defend with a trimmed mean. Nobody has seated a living room on that panel.

## How it works

**Phone (private):** your country ("You are the MEXICAN judge"). After each dive comes an 8-second sealed window with a 0–10 dial in half points. Afterward the phone shows only "your 7.5 counted" or "your 9.0 was thrown out."

**TV (shared):** the dive, then the named sheet: four scores, the high and low struck through, and the middle two averaged as the mark. Names are shown on purpose, so a deal can be audited, and so can a betrayal.

**Why the trim makes it a game:** a lone judge pumping their own diver is almost always the top score, so it gets thrown out. Judges shading rivals down race not to be the lowest. The only lever that works is a second friendly judge ("boost Mexico, I'll boost Canada"), which means telling someone your country.

**Inquiry:** each judge privately accuses one player of one country. Anyone named correctly by two players forfeits; if that's the winner's judge, the pot drops to the next diver.

## Technical approach

Host tab (YouTube IFrame API), phone PWAs, and one PartyKit room (Durable Object) per room code, over Tailscale Serve.

**Data model:** `Room {phase, divers[4], segments[{in,out}], players[{name, countryId (server-only), scores, accusation}], sheets[{entries, dropped[2], mark}]}`.

**Sync:** a server-authoritative state machine: DEAL → (PLAY → SCORE 8s → SHEET) ×4 → INQUIRY → RESULTS. The player auto-pauses at host-marked out points so the broadcast's real score graphic never shows.

**Hard part:** the sheet must land as one moment. The server buffers scores and releases them all at once (all four in, or the deadline), because arrival order leaks who hesitated. Countdowns use a ping-measured offset to the server clock, so all phones close within about 100 ms. Ties at the trim edge drop exactly one score; a missing judge leaves a median of three.

## v1 scope (humiliatingly small)

- 4 players, 4 divers, one dive each, one pasted YouTube final
- In/out points marked by hand
- 8-second sealed window
- Named sheet: drop the high and low, average the middle two
- One accusation each; forfeit at two correct votes

## Out of scope (for now)

Anonymous sheets (the ISU hid names after 2002 and voted to restore them in 2016: a ready-made variant), 5–7 judges, degree of difficulty, the real panel's marks, other sports.

## Risks & unknowns

- If everyone scores sincerely, the trim flattens the game. The first sheet should hint that a second friendly judge always counts.
- One dive each may be too few for a deal to pay back.
- Whoever's diver goes last can take a favor and then defect.

## Done means

Four people finish a round from a pasted link in under 8 minutes. Every sheet appears complete within 500 ms of its window closing. Marks match a hand-checked trim (unit tests cover ties and a missing judge). In the first playtest, at least one score is deliberately thrown out and one deal is whispered.
