## Overview
For 4 people watching a race on TV. Every phone is both a bookmaker's board (your *pitch*) and a betting slip. To read a friend's prices, you walk over and look.

## Problem
Party betting on a race is one pool where nobody interacts. A racecourse betting ring had bookies chalking prices, punters shopping around, prices moving with the money, and a clerk per bookie. Phones can be the clerks.

## How it works
- Everyone gets 20 chips to bet and a 30-chip float to pay winners.
- **TV:** four runner cards and a 60 s "ring open" clock, then the ~45 s race; betting closes at the annotated final furlong.
- **PITCH** (private, readable at 1.5 m): four tiles on the traditional ladder (evens, 6-4 … 33-1), each showing "bet 2 → win 3", nudged up or down, plus your worst-case loss per runner and a book % that must stay ≥100%.
- **SLIP:** bookie, runner, stake (1/2/5). No prices shown; the receipt tells you what you got, so 1-chip probes are legal.
- On SLIP, your own board keeps taking bets unwatched: shopping is how you get picked off when the race turns.
- Shouted prices don't count. A bookie whose float can't cover a bet turns it away; "BOOK FULL" on the TV is the only public signal.
- After the annotated winner settles bets, the TV shows the leaderboard, each bet's price vs. the best available, and every arbitrage window (best prices summing under 100%) with who caught it.

## Technical approach
PartyKit room, arrival-ordered. State: `{clip{src, runners[4], closeT, winner}, players{id:{name,chips,float,board{prices[4],v},liab[4]}}, bets[{punter,bookie,runner,stake,price,boardV,recvAt}]}`.
- Phones get only their own board, liabilities and receipts; the host gets runners, clock and BOOK FULL; the winner stays server-side.
- A bet fills at the board version live at server receipt; cap check and fill are atomic; no last look.
- The host reports playback time at 4 Hz; bets after `closeT` are rejected.
- **Arbitrage check** on every board change: if Σ 1/(best decimal odds) < 1, open a window.
- **Hard part:** a punter sniping a stale price while the bookie's update is in flight. v1: strict arrival order, board version on every receipt, "publishing…" until confirmed.

## v1 scope (humiliatingly small)
- 4 players, one host tab, one race.
- One 45 s homemade marble race (phone-shot, CC0) plus JSON: colours, `closeT`, winner.
- Ladder, 100% rule, cap, PITCH/SLIP.
- Settlement, leaderboard, price chart, arbitrage log.

## Out of scope (for now)
Real racing footage, bring-your-own clips with a non-playing host, each-way bets, exchange-style laying, tic-tac mode (no talking, hand-signalled prices), multiple races.

## Risks & unknowns
- "6-4" may put off casual players; the payout line has to carry the meaning.
- Boards may converge on fair prices; the bet is that in-race swings plus bookies blind on SLIP keep them apart.
- Mass shouting could sideline the phones, but shouts don't count and the race outruns them.
- Running a book may feel like homework.
- A homemade marble race may not hold the room.

## Done means
- A scripted test proves no phone ever receives another player's board.
- An interleaving test: a bet received at time t fills at the board version live at t, and the cap holds under 50 simultaneous bets.
- Chips are conserved through settlement.
- Betting closes within 250 ms of host time reaching `closeT`.
- A 4-person playtest finishes in under 6 minutes and logs an arbitrage window or a bet filled 2+ ladder steps worse than the room's best price.
