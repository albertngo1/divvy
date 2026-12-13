## Overview
A gossip game for four people, a TV and phones. Everyone privately writes one true, embarrassing line, and a small language model in the host tab holds all four as hidden context. Each phone becomes a private whisper line to it. Tiny transformers copy from context (induction heads): whisper a word from someone's line and the bird recites the rest; whisper one that appears nowhere and it improvises. Only its confidence tells you which.

## Problem
No party game lets you dig a friend's confession out piece by piece, sort gossip from noise, and watch your own secret leak. A tiny model is the perfect leaky confidant; its probabilities are the lie detector.

## How it works
- **Write (45 s, private):** the TV shows a prompt ("the dumbest way you've hurt yourself"); each phone writes 8–20 words. The lines become the hidden memory, labelled A–D.
- **Whisper (120 s, private):** 12 whispers of 1–3 words; the 50 commonest words are blocked. The bird continues for up to 8 tokens, stopping at the end of a line. Each word is shaded by probability: copied words come out solid, invented ones faded. A whisper that hits two lines splits ("cake 48% / car 41%").
- **Pin:** tap the last word you trust. A word is real if your whisper plus the squawk up to it appears verbatim in a confession.
- **TV (public):** the clock, plus four anonymous leak meters showing what share of each line's bits is pinned. Whoever wrote C watches it climb.
- **Score:**
  - Each real pinned word pays its clean surprisal: the bits needed to guess it without the memory. "The" pays nothing; "Zamboni" pays plenty.
  - Each invented word you pin costs 2 bits.
  - Authors keep half their unpinned bits.
- **Reveal:** each line in full, words underlined in their pinners' colours, author named.

The bird only leaks forward: "closet" never reveals what preceded it. Lines that echo the prompt leak first.

## Technical approach
The host tab runs SmolLM2-360M (ONNX, 4-bit) via transformers.js on WebGPU. Phones are PWAs; one PartyKit Durable Object is authoritative. Data: Confession{label, authorId, words[], cleanBits[]} (server and host only), Whisper{playerId, text, squawk[{word, p, alt}]}, Pin{playerId, label, wordIdx[]}. The server queues whispers to the host, checks pins against a verbatim index, unicasts each squawk and broadcasts only meter levels. The memory's KV cache is built once, so a whisper costs a few prefill tokens plus 8 decode steps.

The hard part is legibility, not sync. Copy confidence must sit visibly above improvisation on a 360M model, and "verbatim" must survive casing and spacing.

## v1 scope (humiliatingly small)
- 4 players, one round, one prompt
- 12 whispers each, three shading levels
- Leak meters, coloured reveal, text scores

## Out of scope (for now)
Guessing authors, more rounds, voice whispers, custom prompts.

## Risks & unknowns
- One copy may lose to the prior on unlikely words. Repeating the memory twice strengthens copying.
- People may write fake confessions; a majority veto at the reveal zeroes nonsense.
- Two heads-down minutes are quiet; the meters must carry the room.

## Done means
- **Offline, across 50 synthetic memories:** a word appearing once returns the verbatim rest of its line ≥85% of the time, and a 0.6 probability cut sorts copied from invented words ≥90% correctly.
- **Latency:** p95 whisper latency is under 400 ms on an M1 host.
- **Playtest (four players):** a round runs end to end without a reload, one confession ends half leaked, and someone loses bits to a pinned invention.
