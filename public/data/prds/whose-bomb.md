## Overview
Couch Bomberman for 3-4 players with one change: the TV never draws a lit bomb. A fuse appears only on its owner's phone and on the phone of anyone standing next to it. One arena, one 90-second round, last one standing.

## Problem
Couch Bomberman is a perfect-information game: even a chain reaction tearing across the map is visible coming. Hidden bombs would make it about reading bodies instead. One shared screen can't hide a bomb from three players while showing it to one. Four phones can, and each phone's view shifts with where its player stands.

## How it works
- **TV (public):** a 9x7 arena (pillars and breakable blocks), the avatars, flames, and a LIVE count of burning fuses. The count speeds up a ticking soundtrack. Never an unexploded bomb.
- **Phone (private):** the same arena plus your own bombs, with fuse rings and blast lines, plus any bomb within one tile of you. Controls are a D-pad and BOMB.
- **Rules:** one bomb at a time, a 2.5 s fuse, and range 2 in a plus shape. Bombs are solid. A flame that touches a bomb sets it off, so bombs chain.
- **The read:** dropping a bomb makes no sound and plays no animation. Watch for the rival who paused half a beat too long, then bolted. Faking that pause is a move. A bomb two tiles away can kill you without ever showing on your phone.
- **Talk is adversarial.** "There's one by the top-left!" might be true.
- **Reveal:** the TV replays the round at double speed with every bomb in its owner's color, and freeze-frames each death: "Killed by Sam's bomb, chained from Alex's."

## Technical approach
An authoritative 20 Hz simulation on a LAN Node + Socket.IO server (an edge host adds latency to a twitchy game). Grid steps with a 150 ms cooldown make it an event state machine, not physics. Data is `Arena{tiles}`, `Player{x, y, alive}`, `Bomb{owner, x, y, explodesAt}` and an event log. The host receives tiles, players, flames and the count. Each phone also receives the bombs it owns or that sit within one tile, recomputed every step. The hard part is making deaths feel fair. Phones predict their own movement. The server keeps a clock offset for each phone and judges a blast against the victim's last input, with a 100 ms grace that favors the runner. Chains resolve in time order within the tick, so replays are deterministic.

## v1 scope (humiliatingly small)
- 3-4 players, one arena, one 90 s round
- Movement and bombs only, no power-ups
- Adjacency sense, LIVE count, ticking audio
- The replay with death credits

## Out of scope (for now)
Power-ups, teams, multi-round matches, sudden death, bots, real art.

## Risks & unknowns
- Deaths may feel random rather than read. Levers: fuse length, sense radius 2, a 0.3 s spark.
- Players may stare at phones, leaving the TV a spectator screen.
- Wi-Fi jitter hurts a reflex game.
- The pause tell may be too loud.

## Done means
- Four phones finish a round, and the replay draws every bomb.
- A capture of every frame sent to a phone finds no foreign bomb beyond one tile.
- Re-simulating the event log reproduces every death and timestamp.
- Chain test: A's flame sets off B in the same tick, and B's kill reads "B, chained from A."
- A scripted client that steps out 80 ms before detonation survives.
- At the first playtest someone yells "whose bomb was that?!"
