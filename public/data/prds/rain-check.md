> **Spotted in the news:** WSB-TV's 'Free health clinic gets overwhelming response from community' (Dec. 11, 2026): New Birth Missionary Baptist Church's clinic in DeKalb County was at capacity before Friday's opening after hundreds lined up Thursday night.

## Overview
Rain Check is a gate-and-text tool for one-day and weekend free clinics (church health fairs, Remote Area Medical events, dental days). Hours before the doors open, it tells each person in line whether their service will likely reach their number. Everyone past the cutoff gets something better than "go home": first place at the next clinic, or a booked appointment nearby.

## Problem
On Dec. 11, 2026, WSB-TV reported that New Birth Missionary Baptist Church's free clinic in DeKalb County, Georgia, was at capacity before Friday's opening after hundreds lined up Thursday night. The church said it was "unable to accept additional patients." The report mentions no referral for the rest.

It repeats across Remote Area Medical's ~90 clinics a year:
- Takoma Park, Maryland (October): first cars arrived before midnight for a 6 a.m. opening; 80 cars by 4 a.m.
- Knoxville (February): a woman had spent two nights in her car before the doors opened.

Demand is rising: 60 Minutes reported in April that 3 million people had already lost coverage, with 10 million projected within three years. A turned-away patient loses a night, gas and often a day's pay, then goes to the ER.

## How it works
1. At the lot entrance, a volunteer's phone issues a number and records the service wanted (dental, vision or medical) and an optional phone number.
2. Before opening, volunteers check in, so the tool knows chairs and providers per station.
3. A forecast turns stations × hours × past throughput into an expected last number per service, with a range.
4. By 3 a.m., every number gets a text: "likely," "maybe" or "unlikely," plus a nudge to switch lines if vision has room and dental doesn't.
5. When a service closes, everyone still waiting gets a rain check: a code for first-in-line numbers at the organizer's next event, or one of the slots that partner health centers and dental schools pledged ahead of time.
6. When the next clinic is announced, rain-check holders hear first.

## Technical approach
- Offline-first PWA for gate volunteers (lots have bad signal), syncing to Postgres; SMS via Twilio.
- Forecast: patients per chair-hour by procedure mix, learned from past event logs and updated live as patients are seen; Monte Carlo gives the cutoff range.
- The hard part: dental throughput swings with procedure mix (extractions vs. fillings), and partner slots are scarce, so pledges must be confirmed in writing.

## v1 scope
- One weekend clinic, one organizer
- Gate numbering, service choice, SMS status
- Cutoff forecast from planned chair counts and that organizer's last event
- Printed rain-check cards with a code; a spreadsheet of next-event priority

## Out of scope (for now)
- Online pre-registration or lotteries (they shut out people without phones)
- Clinical records or EHR integration
- Rain checks honored across different organizers

## Risks & unknowns
- **Who pays**: organizers have no software budget. Hospital community-benefit funds or a foundation would sponsor. RAM already texts numbers and might build this itself.
- A wrong forecast breaks trust; "unlikely" has to be honest, not a brush-off.
- Rain checks can be resold; tie each to a name.
- Health centers may have no slots to pledge, especially dental.

## Done means
At one clinic, every ticket gets a status text before doors open; the forecast last number for each service lands within 10% of the actual; at least 80% of people not seen leave with a rain check; and at the organizer's next event, rain-check holders are verifiably seen first.
