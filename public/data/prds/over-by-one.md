## Overview

A sweepstake for any show that ends with a winner being read out. Four friends each secretly own one finalist; the winner's owner takes the pot, unless the room agrees to split it first.

## Problem

Sweepstakes make a show matter, then go dead fast. Once your contestant looks hopeless you stop watching, and the climax matters to one person. Poker's fix is the chop: before the last hand, the table agrees to split. But a chop needs public positions. Here nobody's is.

## How it works

The core is Nash's demand game (1953): secret asks, and a deal only if they fit.

**Phone (private):** your finalist ("You own CHEF RIOS") and one big thumb dial for your ask, from 0 to 100 chips. If your finalist is eliminated, nobody else knows it was yours ("You're out. Nobody knows.").

**TV (shared):** the show, the pot (100), the finalists still standing, and one huge number, how far over the pot everyone's asks add up: OVER BY 37. Never whose ask is whose.

**The window:** the referee opens it when the final act starts. Asks start at 100; move yours anytime while the show plays on. The instant the asks fit, the deal snaps shut: CHOP. Everyone gets exactly what they asked for, and any slack rides on the reveal to the winner's owner. If the referee hits REVEAL first, it's winner-take-all.

A judge frowns and the number lurches; everyone pleads with "whoever owns Rios" to come down. Anyone can end it by paying the last few chips, so the question is who blinks. The friend refusing to budge may own someone voted off twenty minutes ago and be bluffing for a share of a pot they can't win.

## Technical approach

Host tab (YouTube embed plus referee buttons), phone PWAs, one PartyKit room per code, over Tailscale Serve.

**Data model:** `Room {phase, pot, finalists[{name, out}], owners (server-only), asks{playerId: int}, lock {asks, at, slack} | null, winner}`.

**Sync:** phones send absolute asks, throttled to 20 Hz; the single-threaded room applies them in arrival order. The first update that makes the asks fit locks the deal; later ones are rejected and phones snap to the locked values. The meter broadcasts net changes in 66 ms ticks, so no single player's move can be picked out.

**Hard part:** a lock that feels fair. Two concessions are always in flight at the end, and jitter decides which arrives first. It needs one ordering, an instant freeze on every phone, and a TV replay ("locked by a 4-chip drop").

## v1 scope (humiliatingly small)

- 4 players, 4 finalists, one pasted clip
- Secret one-to-one ownership, 100-chip pot
- One window, opened by the referee, closed by REVEAL
- Lock at first fit; slack rides
- An OUT button for eliminations

## Out of scope (for now)

Several windows, buying finalists instead of drawing them, side bets.

## Risks & unknowns

- An instant even chop kills the drama, so the window must open late.
- Everyone may hold out, making every round winner-take-all.
- The eliminated owner's sigh may give them away instantly.
- Thumbs are readable across the couch.

## Done means

Four people finish a round in under 10 minutes; the meter reacts within 150 ms of a thumb move. A property test over 10,000 random update orderings never locks a deal that doesn't fit and never locks twice, and payouts always total exactly 100. Across three playtest rounds, at least one ends in a chop and one goes to the reveal.
