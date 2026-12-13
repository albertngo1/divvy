> **Spotted in the news:** 'Windsor water supply unaffected by global fluoride shortage' (AM 800 CKLW), the same week Ottawa and Hamilton announced fluoridation pauses and Winnipeg cut its dose after a major producer left the market; Baltimore and WSSC Water had already cut to 0.4 mg/L in April.

## Overview
Point Seven is a live registry of every fluoridation pause, dose cut and restart by water system, with alerts for the people whose decisions depend on it: pediatric dentists, pediatricians, school varnish programs, parents mixing infant formula.

## Problem
Fluorosilicic acid is a by-product of phosphate fertilizer with few producers, and in 2026 its supply broke twice. In April an Israeli plant stopped shipping, and Baltimore (about 1.8M customers) and WSSC Water (about 1.9M) cut from 0.7 to 0.4 mg/L. In December Hamilton's supplier stopped delivering after November 30, Ottawa's two plants were set to pause on December 16 and 24, and Winnipeg cut its dose. Manitoba blames a producer's exit. Deliberate stops add more: Utah and Florida banned fluoridation in 2025, and towns keep voting it out.

The supplement schedule depends on the water level. Since the FDA's October 31, 2025 action, swallowed fluoride is for children 3 and up at high cavity risk. A 7-year-old gets 1.0 mg/day below 0.3 ppm, 0.5 mg at 0.3-0.6, none above. A Baltimore child at 0.4 changed dose this spring; an Ottawa child changes again at restart, when leftover drops add fluoride in the years teeth can be marked by fluorosis. CDC's My Water's Fluoride depends on states choosing to report and isn't live. Consumer Confidence Reports describe last year. Dentists hear about pauses from the evening news, if at all.

## How it works
- Registry: one row per system with status (fluoridating, reduced, paused, never), target and latest known level, and a dated source link for every change.
- Detection: daily searches of news, utility pages and council agendas for 'fluoride' near pause, suspend, reduce or resume; a person confirms each hit.
- Practice alerts: a practice uploads patient ZIP codes (mapped to water systems) and gets one email per change, e.g. 'Ottawa paused Dec 16; high-risk patients aged 3 to 16 may now meet the ADA supplement schedule; re-check at restart.'
- Parent page: an address shows today's status, what it means for formula water, and the last change.

## Technical approach
- Postgres/PostGIS; US system IDs and populations from EPA SDWIS; service areas from public national boundary layers, with ZIP-to-system tables as fallback; Canadian utilities mapped by hand.
- A news and RSS crawler plus a small classifier feed a human review queue. CDC and CCR values fill gaps but aren't treated as current.
- The hard part is freshness. No real-time fluoride feed exists, so every row shows when it was last confirmed, and utilities can self-report in one click.

## v1 scope (humiliatingly small)
- US and Canadian systems serving at least 250k people, plus every 2026 shortage event found.
- A static site, an RSS/email change feed, and a printable dose-change handout.
- Ten pediatric dental practices on the alert list.

## Out of scope (for now)
- Wells and small systems, EHR integration (Dentrix, Open Dental), dosing advice beyond quoting the published schedule.

## Risks & unknowns
- Who pays: probably not single practices; better bets are state oral-health programs, dental service organizations, or licensing to practice-management vendors. Sponsorship would look like industry PR.
- Politics: fluoride is contested, so the registry reports status neutrally.
- Liability: alerts quote the published schedule and never advise on individual patients.

## Done means
The registry lists every 2026 change in Baltimore, WSSC, Hamilton, Ottawa and Winnipeg, with sources and dates. A new pause at any 250k+ system appears within 48 hours. At least three of the ten practices say an alert changed a prescription or a handout.
