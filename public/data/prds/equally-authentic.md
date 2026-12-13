## Overview
Equally Authentic is a single-player browser puzzle game for fans of Chants of Sennaar and Papers, Please. You are the treaty translator between two invented states. Real treaties end with "both texts being equally authentic", and your job is to exploit that sentence: two versions that both parliaments ratify, yet that still share one meaning an arbiter can enforce.

## Problem
Language games ask you to decode. Nobody has built the opposite verb, crafting ambiguity on purpose, though diplomacy runs on it. History supplies the levels: Article 17 of the 1889 Treaty of Wuchale said in Amharic that Menelik "may" use Italy for foreign relations and in Italian that he "consents to", and the gap ended at Adwa in 1896. Waitangi's English "sovereignty" became kāwanatanga, governorship, in Māori. Resolution 242's English "territories occupied" lacks the "the" that French "des territoires" can carry.

## How it works
Each level is a treaty of 3 to 6 articles in two columns, one per language, with interlinear glosses for reading the invented languages. You fill each article's slots from a tray of phrase tiles.
- Each side has red lines ("nothing may imply we leave ALL the islands").
- Each parliament reads only its own column, taking the natural reading its grammar defaults to.
- Each side's press reads the other column; a scandal meter rises when its natural reading offends them.
- The arbiter applies the real rule in Article 33(4) of the Vienna Convention on the Law of Treaties: where texts diverge, adopt "the meaning which best reconciles the texts", given the treaty's object and purpose, i.e. the preamble you also wrote. If the versions share no reading, the treaty is void.

Ratify both, keep scandal low, then watch a 20-year epilogue: a crisis hits one article, the arbiter rules, and your ambiguity holds or becomes a war. Levels add one language difference at a time: articles versus bare nouns, one modal for both permission and obligation, inclusive versus exclusive "we", evidentials, dual number.

## Technical approach
TypeScript and Svelte, no backend. Meaning is a small frame per article: `{actor, act, object, quantity: all|some|unspecified, modality: may|must}`. Each tile maps to weighted partial frames per reader culture; an article's reading set is the product of its slot readings. Natural reading is the argmax under that culture's priors. Red lines and scandal triggers are predicates over frames. The arbiter picks, from the intersection of both reading sets, the frame closest to the preamble's purpose frame.

A brute-force solver validates levels offline (6 tiles in 8 slots is about 1.7 million combinations per article, seconds in Node); a level ships only with 1 to 20 solutions. The hard part is fair priors: players must be able to predict a natural reading from the glosses, or it becomes guess-the-designer.

## v1 scope
- One treaty, 3 articles, one epilogue screen
- Two romanized invented languages with two differences (articles; may/must)
- About 30 tiles, glosses always on
- Parliament, press and arbiter checks with plain-text explanations

## Out of scope (for now)
Invented scripts, voice, a campaign map, real languages, multi-party treaties.

## Risks & unknowns
It could feel like homework; every level needs a gasp moment borrowed from history. Over-clever priors make solutions arbitrary. Keep the states invented; cite real history only in level intros.

## Done means
Three new playtesters ratify the v1 treaty in under 25 minutes without hints; the solver reports 1 to 20 solutions; at least one tester's first ratified draft fails at arbitration and they can explain why from the screen.
