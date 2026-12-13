## Overview
An extraction shooter (Tarkov, Hunt, Arc Raiders) squeezed into one five-minute round for four people on a couch. The TV shows a five-zone map with nobody on it. Your phone privately holds your zone, bag, HP and bullets. A two-seat lift decides who keeps anything.

## Problem
The genre's most retold moment: two strangers in a corridor, and one of them saying "don't shoot." Party games never get it, because everything in them is public and turn-based. In a living room, everyone hears everything, so that plea becomes a broadcast that costs you.

## How it works
- **TV (public):** five zones in a ring (Pharmacy, loot 1-3, up to the Server Room, 6-9), the raid clock, gunshot pings ("GUNSHOT: Rooftop") and lift info. Never positions or bags.
- **Phone (private):** your zone, a 3-slot bag, 2 HP and 2 bullets. MOVE to an adjacent zone (6 s), SEARCH (8 s, one loot card), or BOARD (a 3 s hold at the lift).
- **Heartbeat:** every 5 s, all phones pulse LISTEN at once and show "Quiet" or "FOOTSTEPS: someone is here." Never who. Alerts only land on the beat, so no buzz singles out a face.
- **Encounter:** everyone in the zone has 4 s to pick WAVE or SHOOT at the same time. WAVE/WAVE is a truce, and your phones swap names. SHOOT against WAVE costs the waver 1 HP and their best item. SHOOT/SHOOT costs both 1 HP. Shots ping the TV, and a dead raider's bag stays behind. You can still shoot a truce partner, but that shot is signed.
- **Talk is public.** There's no chat. Brokering a truce out loud tells the room where you are. Lying is legal.
- **Lift:** at 2:30 the TV names its zone. At 3:30 it opens for 20 s with two seats, and everyone else loses everything. Your score is your extracted bag.
- **Reveal:** the TV replays every path and every choice. This is where the yelling happens.

## Technical approach
An authoritative room on PartyKit or Durable Objects. State is `Zone{neighbors, deck, stash}`, `Raider{zone, transit, hp, ammo, bag, truces}` and `Encounter{members, closesAt, choices}`, plus an event log for the replay. Each socket gets its own projection: a phone receives only its own raider and its own encounter, so hidden state never touches the wire. With 5 s beats, latency doesn't matter. The hard part is timing. Every private event must be quantized to the heartbeat. Commits must resolve even when a third raider arrives mid-window. A phone that slept must reconnect without leaking anything.

## v1 scope (humiliatingly small)
- Exactly 4 players, one 4-minute raid
- 5 zones, loot cards worth 1-9, no gear
- WAVE/SHOOT only, 2 HP, 2 bullets
- One lift with two seats

## Out of scope (for now)
PvE drones, trading, loadouts, a persistent stash, ghosts, multiple extracts.

## Risks & unknowns
- One-shot dilemmas drift toward always shooting. The levers are the truce name swap, pings that draw vultures, and 2 HP.
- Four players may unmask each other too fast. Try five.
- Encounter density depends on travel and search times.

## Done means
- Four phones finish raid, lift and reveal without a reload.
- A capture of every frame sent to a phone finds no foreign zone or bag.
- Every FOOTSTEPS alert lands on the 5 s grid (within 50 ms).
- Unit tests cover the WAVE/SHOOT matrix, including a zone with three raiders.
- First playtest: someone says "don't shoot" aloud, and three of four want a rematch.
