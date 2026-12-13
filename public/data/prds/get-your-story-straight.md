## Overview
A three-player interrogation game for one room: two suspects, one detective, one TV. Suspects get 60 seconds to agree an alibi in a notebook only their phones show, then it's wiped. The detective asks three questions; both suspects answer at once, separately. A small language model in the host tab scores each answer pair by pointwise mutual information: how many bits one suspect's answer saves it when predicting the other's. Obvious agreement is worth almost nothing; an odd shared detail is heavy evidence.

## Problem
Matching-answers games (Newlywed, Mind Meld) count "pizza = pizza" the same as an obscure match, so the winning play is the obvious answer. Interrogators know a coincidence anyone could produce isn't corroboration. A language model can price that surprise in milliseconds.

## How it works
- **Alibi (60 s, silent):** the TV shows the crime card ("The office cake vanished at 9:40 pm. You two say you were at dinner."). Each suspect's phone shows a two-column notebook, one column each, hidden from the detective. At the buzzer it's wiped.
- **Questions (×3):** the detective types a question while their phone privately shows a **split meter**: the model's collision entropy H₂ over an answer's first word, shown as "strangers would match 1 in 40", which becomes the question's bar. The TV shows the question and clock; each suspect has 20 s to type up to four words, blind to the other.
- **Two-way mirror:** only the detective sees locked answers and stamps, so the next question can dig into a crack.
- **Stamps:** CORROBORATED if PMI ≥ bar, WEAK if 0 < PMI < bar ("anyone would say beer"), CONTRADICTED if PMI ≤ 0. WALK needs no contradictions and two corroborations; otherwise BOOKED.
- **TV reveal:** answers side by side, bits against bar, verdict.

## Technical approach
The host tab renders the TV and runs SmolLM2-360M (ONNX, 4-bit) via transformers.js v3 on WebGPU in a worker. Phones are PWAs; a PartyKit room (Durable Object) is authoritative. Data: Room {phase, roles, endsAt}, Notebook {colA, colB} (deleted at the wipe, never cached), Question {text, barBits}, Answer {suspectId, text}, Stamp {pmiBits}. Routing *is* the game: notebook edits reach only the suspects, and answers reach only the detective until the reveal. Split meter: one pass after "Detective: Q / Suspect:", −log₂Σp², debounced 300 ms while typing. PMI: four short passes, ½[(lp(B|Q,A) − lp(B|Q)) + (lp(A|Q,B) − lp(A|Q))], with each suspect's earlier answers in both contexts. The hard part is calibration: paraphrases ("noodles" vs "pad thai") must land between exact matches and contradictions, and codes must fail. Answering everything identically is already predicted by your own history (WEAK); gibberish falls under a plausibility floor on lp(A|Q).

## v1 scope (humiliatingly small)
- 3 players, one round, one of 10 crime cards
- 60 s notebook, wiped at the buzzer
- 3 questions; answers ≤ 4 words, 20 s each
- Detective: split meter, mirror, one "I don't buy it" veto

## Out of scope (for now)
Rival suspect pairs, role rotation, voice answers, generated crime cards.

## Risks & unknowns
- PMI on 1–4 word answers may be noisy on a tiny model; normalize casing.
- First-token H₂ may be dominated by "the"; fallback is the collision rate of 16 sampled answers.
- If 60 s can't cover enough details, detectives always win; tune the bar multiplier.

## Done means
On a LAN (three phones, one laptop) a round runs alibi → wipe → questions → reveal with no reload. Socket logs show the detective never receives notebook text and suspects never see each other's answers early. On 40 hand-labelled pairs, rare exact matches stamp CORROBORATED, "beer/beer" WEAK, and contradictions CONTRADICTED at least 85% of the time. A four-round playtest yields at least one WALK and one BOOKED.
