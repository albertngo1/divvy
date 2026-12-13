## Overview
For 4 friends already watching something together. Each player holds one bet on the clip that every phone can read except its owner's, plus one DOUBLE that freezes the TV.

## Problem
Betting on a show is a lonely sweat: you know your bet, and the room is furniture. Indian poker (your card on your forehead) puts your whole hand in other people's faces, but it has no clock. Put the forehead card on a live clip and the show keeps making those faces react.

## How it works
- Each player gets one prop from a 10-prop deck annotated for this clip ("a judge says 'raw'", "something hits the floor").
- **Phone (private):** the other three props with names, yours as ▮▮▮▮, and a one-shot DOUBLE.
- **TV:** the clip, names, live/dropped status and the pot. Never prop text.
- Everyone antes 1. The first live prop to fire takes the pot.
- **DOUBLE** freezes the TV on the frame you pressed. Every other live player has 8 s to privately TAKE (match the doubled stake) or DROP (forfeit). Answers reveal together and play resumes. If all drop, you win. Stakes go 1→2→4→8→16.
- Lying is the point. Everyone wants you to think your prop is hot so you double into their takes, and a rival's double tells you what they think of yours.
- A fire ends the round. A scrubber reveals every prop and drop ("Dana folded 3 s before her own prop").

## Technical approach
PartyKit room (Durable Object). State: `{clip{src, props[{id,text,fireTimes[]}]}, players{id:{name,propId,paid,live,doubleUsed}}, stake, pot, freeze{by,atT,answers}, hostT}`.
- The server leaves each phone's own prop out of its payload, not just hidden in the UI. The host gets no prop text until the end.
- The host owns the `<video>` and reports `currentTime` at 4 Hz. Props fire when `hostT` passes their annotated times.
- **Freeze:** the server turns the double's arrival into a clip time; the host pauses and seeks there.
- **Hard part:** a DOUBLE racing a prop fire, blurred by phone latency, 250 ms reports and ±0.5 s annotation error. Rule: a double within 0.75 s of a live fire time is rejected as "too late" and doesn't spend the button.

## v1 scope (humiliatingly small)
- 4 players, one host tab, a room code, one round.
- One 2.5-minute clip from a CC-BY Blender Studio film plus a 10-prop JSON, or any local MP4 with its own JSON.
- Ante, one DOUBLE each, freeze, take/drop, first-fire payout, tie and no-fire splits.
- Reveal scrubber.

## Out of scope (for now)
Blind swaps (each side sees only what it gets; the first v2 test), redoubles, bankrolls across rounds, props generated from play-by-play or esports logs, live TV, a prop-writing tool.

## Risks & unknowns
- An obviously-first prop makes decisions trivial. Tune the deck so no prop wins over 35% of 200 simulated deals.
- A group that won't lie turns it into a lottery.
- Freezes may kill momentum.
- Rewatchers know every fire time; annotated clips are the bottleneck.
- Three visible props may be too little to reason from.

## Done means
- A scripted test proves no phone ever receives its own prop.
- A DOUBLE freezes the TV within 300 ms; play resumes after 4 answers or 8 s.
- A fire ends the round within 500 ms of its annotated time. Tie, no-fire and all-drop payouts are unit-tested, and chips are conserved.
- A 4-person playtest finishes in under 7 minutes with at least 2 doubles.
