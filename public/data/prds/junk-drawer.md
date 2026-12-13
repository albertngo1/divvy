## Overview
A sixty-second scavenger hunt for four people, a TV and phones. Each phone privately gets a sentence ending in a blank ("Customs confiscated my ___"), and you set a real object from the house that fills it on the coffee table. A small language model in the host tab measures how surprised it is by that object in that sentence, and you bank those bits only if the room, blind to your sentence, can still match the object to it.

## Problem
"Go find something that..." is a great party engine nobody can score: a sock is nothing, a live hamster breaks the game, and the middle gets argued. Dixit votes on "clever, not random" but can't say how wild a pick was. The model can, and blind matching keeps it honest.

## How it works
- **Deal (private):** each phone shows one frame from a curated deck, blank last.
- **Scramble (75 s):** the TV shows a clock and four LOCKED/OPEN tiles. Your phone has 3 private asks: type a candidate ("colander") and see MILD, ODD or WILD. Lock a 1–2 word name. Swap until the buzzer: keep the ODD spatula, or sprint upstairs for something WILD?
- **Match (60 s, private):** the TV shows six frames (four real, two decoys) and the four object names; the objects sit in front of everyone. Each phone assigns every other object to a frame. Out loud, the loudest guess would decide.
- **Reveal:** per frame, the model's top three fills, then the owner holds up the object and its bits appear.
- **Score:** wildness = log₂(p(favourite fill) ÷ p(object)), the bits beyond the model's top guess. The owner earns wildness × (correct matchers ÷ 3); each correct match pays the matcher 3.
  - An obvious object scores about 0, and so does one nobody can place.
  - A 13-bit cheese grater that two of three people place earns about 9.

## Technical approach
The host tab runs SmolLM2-360M (ONNX, 4-bit) via transformers.js on WebGPU. Phones are PWAs; a PartyKit Durable Object is authoritative.
- **Data:** Player{id, frameId, asksLeft, object{name, bits}, matches{objectId→frameId}}; frames store a favourite fill and its log-prob, found offline by scoring ~3,000 nouns.
- **Asks and locks:** each is one teacher-forced pass over frame + name + "." (~25 tokens, ~30 ms). Asks return only a bucket; exact bits stay on the server until the reveal.

Sync is trivial. The hard part is honest bits:
- Longer names cost more on their own, hence the two-word cap.
- Frames end in "my ___", so a/an never matters.
- A majority "call it what it is" veto re-scores "antique soup ladle" as "ladle".

## v1 scope (humiliatingly small)
- 4 players, one round
- 12 curated frames: 4 dealt, 2 decoys
- 3 asks, 75 s scramble, 60 s match, text reveal

## Out of scope (for now)
Camera checks on objects, player-written frames, more rounds, remote play.

## Risks & unknowns
- Bits may track rare words more than absurdity ("sextant" vs "fork"). Pick frames where context does the work.
- Small flats run out of objects; frames must accept food.
- Four players may solve matching by elimination, even with decoys.

## Done means
- **Offline:** in every frame, ten obvious household objects score under 6 bits and ten absurd ones over 12.
- **Latency:** an ask returns in under 300 ms on an M1 host.
- **Playtest (four players):** a round runs end to end without a reload, and one object scores over 12 bits yet is matched by two of the three others.
