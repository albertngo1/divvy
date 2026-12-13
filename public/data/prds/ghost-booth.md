## Overview
Ghost Booth is a browser practice gym for interpreting students and working interpreters keeping a pair sharp. You interpret a real European Parliament plenary speech into your mic; it then aligns your rendition against the original and against the interpretation that went out live on Parliament's own language channel, and shows you, like a racing game's ghost car, where you fell behind the pro and what you lost.

## Problem
Interpreting students practice for hours a day, mostly alone with a recorder and the EU's Speech Repository; feedback means re-listening to yourself or waiting for a teacher. Two things every trainer checks are mechanical to measure, yet unmeasured: ear-voice span (décalage, how far behind the speaker you run) and dropped "problem triggers", Daniel Gile's term for numbers, names, acronyms and lists. The answer key already exists: EP plenaries are interpreted live into all 24 official languages, and the channels are published with the video.

## How it works
1. Pick a speech from a small library, filtered by language pair, length and speaking rate.
2. Press go. The floor audio plays in your headphones while the browser records your mic.
3. When it ends you get: your lag curve overlaid on the pro's; a checklist of every number, name and acronym in the source, red where the pro got it and you didn't; omissions (source chunks with no counterpart in your output), split into "the pro compressed this too" and "only you lost it"; and your three worst lag blow-outs, each with a 15-second replay of source, you and the pro.
4. A daily streak and a trend of median lag and trigger accuracy.

## Technical approach
Python (FastAPI) backend, Svelte front end. Ingest: ffmpeg pulls the floor track and one booth track per speech from the plenary video's audio renditions, cut to one speaker's turn. Transcription: faster-whisper large-v3 with word timestamps, refined by WhisperX forced alignment.

Alignment: split the source into clause-sized chunks; embed source, user and pro chunks with LaBSE; run monotonic dynamic time warping over the similarity matrix, constrained to lags of 0 to 10 seconds. Ear-voice span per chunk is target onset minus source onset. Triggers: per-language number normalization (text2num, so "dreiundzwanzig" becomes 23), multilingual NER for names and a regex for acronyms, matched inside the aligned window.

The hard part is fairness. Interpreting is not translation, and pros compress on purpose, so the pro is a reference, never gold, and scores stay relative ("you dropped what the pro kept"). Relay is a trap: when a speaker uses a smaller language, the booth may be interpreting another booth, roughly doubling its lag. Detect a consistently long pro lag and label that ghost as relay.

## v1 scope
- One pair, German to English (verb-final German makes lag interesting)
- 10 hand-picked speeches, pre-downloaded and pre-transcribed
- Lag overlay and numbers checklist only
- Runs locally, no accounts

## Out of scope (for now)
Real-time feedback during the speech, UN Web TV, sign language, terminology glossaries, teacher dashboards, grading of style.

## Risks & unknowns
Reuse terms for Parliament's audiovisual material must be checked before anything goes public; v1 stays local. Stream access is unverified; Whisper may mis-time fast speech; alignment may fail on restructured renditions.

## Done means
On 20 hand-annotated chunks from three speeches, lag estimates land within 0.6 seconds of hand measurement. Ghost Booth flags every number a test user deliberately skipped, with at most one false alarm per speech. A working interpreter agrees with its top-three blow-outs on at least two of three speeches.
