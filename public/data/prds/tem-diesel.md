> **Spotted in the news:** DNE Africa's 'Diesel shortage: new 4-city warning in Mozambique', the latest in a 2026 run of shortages after diesel rose about 46% in May and Tete fell to one open station in September.

## Overview
Tem Diesel ("got diesel?") is a WhatsApp service that tells minibus (chapa) drivers in Maputo which stations have diesel right now and how long the line is, built from the reports drivers already pass around.

## Problem
Mozambique keeps running dry:
- In April, drivers waited hours for a few liters.
- In early May, diesel jumped about 46% to a record 166.25 meticais a liter as the Middle East conflict disrupted supply.
- In August, reports said thousands of diesel chapas in Greater Maputo were off the road.
- In late September, Tete was down to one open station during a petrol shortage.
- On Dec. 7, a fault at Petromoc's Matola terminal squeezed Maputo again, and this week's headline is a new diesel warning for four cities.

Ethiopia and Burundi had the same queues this year. A chapa earns by the trip, so a morning spent driving between empty stations, burning fuel that can't be replaced, is a lost day for the crew and a missed commute for the passengers. Today the information moves as forwarded WhatsApp messages, unverified and often hours old by the time it arrives.

## How it works
1. Drivers send a short WhatsApp text or voice note to the Tem Diesel number: "Galp Xipamanine tem gasóleo, fila 40."
2. The bot extracts station, fuel, availability and queue size, matching the station against a list of every Maputo and Matola pump.
3. Each report decays: it counts for 30–90 minutes, weighted by the reporter's track record and by whether a second driver confirms it.
4. Every 15 minutes, a WhatsApp Channel posts the current list: stations with diesel, estimated line, last confirmation time.
5. Drivers can ask "diesel perto Zimpeto" and get the three nearest confirmed stations.
6. Station attendants and distributors can register as verified reporters, so "tanker arriving 14:00" appears before the line forms.

## Technical approach
- WhatsApp Business Platform (Cloud API) for 1:1 messages and a WhatsApp Channel for broadcast. No scraping of groups, which breaks Meta's terms and gets numbers banned.
- Portuguese extraction with a small language model plus rules for station names and numbers; speech-to-text for voice notes.
- Station list from OpenStreetMap plus one drive-through check.
- Data model: station → reports (time, reporter, fuel, queue) → current state with a confidence score.
- The hard part: freshness and honesty. Stale or planted reports (a station owner drawing a crowd) would ruin trust in a week.

## v1 scope
- Maputo and Matola, diesel only
- One chapa association's members as seed users
- Text and voice reports in; Channel posts and nearest-station replies out
- Reporter reputation from simple confirmation counts

## Out of scope (for now)
- Petrol, gas, prices
- Payments or fuel reservations
- Other cities and countries
- A standalone app

## Risks & unknowns
- **Who pays**: WhatsApp per-message fees add up. Candidates are transport associations, fleet owners, a sponsoring distributor, or a donor during crises. Demand vanishes when supply recovers.
- Similar apps exist elsewhere (Madeya in Ethiopia, Que in Nigeria). The bet is that no install beats a prettier map.
- Authorities may dislike a public shortage map.
- Paying reporters through M-Pesa or e-Mola would attract fake reports, so v1 pays nothing.

## Done means
During one shortage week in Maputo, at least 300 drivers follow the Channel, at least 70% of "has diesel" listings are confirmed by a second report or a spot check within the hour, and surveyed drivers report a median search time at least 30% shorter than the week before.
