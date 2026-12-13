## Overview
Charades for four in one room, with one rule changed: you don't guess the title, you put the machine within reach of it. One actor mimes a secret title; three guessers type short guesses on their phones instead of shouting. A small language model in the host tab measures how many bits it still needs to produce the exact title from each guesser's last three guesses. Drop under the bell line and the model could say it itself: the bell rings and you win.

## Problem
Charades scores exact title or nothing: "dinosaur movie, island, Spielberg" earns the same zero as silence, and in the shouting the actor can't tell who is close. Partial knowledge goes unrewarded; the actor mimes blind.

## How it works
- **TV (shared):** category (MOVIE / SAYING), 90 s timer, three unlabeled heat bars in shuffled order, the bell. Everyone sees that *somebody* is at 4 bits, never who.
- **Actor's phone (private):** the title, plus one row per guesser with name, last three guesses and a live bits-to-go bar. It buzzes when anyone goes hot, so the actor points at the warm guesser and reacts to their exact words.
- **Guesser's phone (private):** a three-word guess box (one guess per 2 s) and your own list. No meter: only the actor knows how warm you are.
- **Scoring:** bits-to-go = −log₂ p(title | "Charades. Category: movie. Guesses: X; Y; Z. Answer:"). Bell at ≤ 2 bits (the model now gives better than 1-in-4 odds on the exact title). Bell-ringer +3, actor +2, anyone who reached 6 bits +1.
- **Reveal:** the winner's guesses as a waterfall showing how many bits each removed (drop it, re-score).

Shouting is legal but self-defeating (rivals type what you say), so rooms go quiet by themselves.

## Technical approach
Host tab renders the TV and runs SmolLM2-360M (ONNX, 4-bit) via transformers.js v3 on WebGPU in a worker. Phones are PWAs; a PartyKit room (one Durable Object) is authoritative. Data: Room {code, phase, actorId, titleId, endsAt}, Guess {playerId, text, ts}, Score {playerId, bits, minBits}. The title goes only to the actor and host. The server validates each guess and forwards {playerId, last3} to the host. The worker does one teacher-forced pass (~60 tokens) and returns bits. The server pushes rows to the actor, anonymized bars to the TV, and calls the bell; stale jobs are dropped newest-wins. The hard part is making bits-to-go an honest warmth signal on a tiny model, and getting it onto the actor's phone in under 300 ms so the pointing still matches the mime.

## v1 scope (humiliatingly small)
- Exactly 4 players, one 90 s round
- 30-title deck, curated offline: keep a title only if three hand-written clues without title words reach ≤ 2 bits
- Fixed bell line, no settings; LAN room-code join
- Actor dashboard, heat bars, waterfall

## Out of scope (for now)
Role rotation, multi-round scores, drawing mode, voice guesses, custom decks, on-phone inference.

## Risks & unknowns
- A 360M model knows a few hundred famous titles at best; curation is everything.
- Warmth may jump on one odd word; may need min-over-window smoothing.
- Typing while watching a mime is awkward; OS dictation may help.
- No WebGPU on the host means a much slower WASM fallback.

## Done means
On a LAN with four phones and a laptop, a round runs lobby → mime → bell → reveal with no reload. A 200-guess bot run shows p95 guess-to-actor-bar latency under 300 ms. All 30 curated clue triples ring the bell while three unrelated words stay above 8 bits. In a live 3-round playtest, a bell rings at least once from guesses containing none of the title's words.
