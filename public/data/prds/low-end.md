> **Spotted in the news:** 'Elon Musk building 64ft wall around datacenter campus after noise complaints' (Guardian) and 'Live Nation Makes Sound Adjustments After Mystic Lake Amphitheater Complaints' (TicketNews), the same week residents are building their own DroneAware nodes to log delivery drones (Tom's Hardware).

## Overview
Low End is a neighbor-owned noise network for low-frequency and tonal sources: turbines powering AI data centers, cooling yards, amphitheater bass, substations. Calibrated window-sill sensors show what a dBA reading hides, in a report a code officer, council or lawyer can act on.

## Problem
Since mid-2025, neighbors in Southaven, Mississippi have lived beside turbines powering xAI/SpaceX data centers; the count reportedly went from 3 to 57 in under a year. A June 2026 class action (Haley v. X.AI Corp.) describes a roar, a low-frequency rumble and a tonal whine. A $7M wall barely helped, and a 64-foot one is due in January 2027. At Shakopee's new Mystic Lake Amphitheater (41 shows, 500,000+ tickets), complainants were told to call Live Nation, whose own staff measured. Irvine is revisiting its rules after low-frequency amphitheater complaints; Loudoun County admits its dBA ordinance may miss such sound.

A-weighting cuts 50 Hz by about 30 dB, so what keeps people awake barely registers. Measurements are rare, daytime and often the operator's; most phone mics filter below about 100 Hz; a Class 1 survey costs thousands for a few nights.

## How it works
- Each sensor logs 1/3-octave levels from 25 Hz to 10 kHz every second, plus LAeq, LCeq and LC minus LA. WHO's community-noise guidelines recommend a frequency analysis when dBC exceeds dBA by more than 10 dB.
- ANSI S1.13 prominence ratios flag a turbine's 120 Hz whine even when the overall level is legal.
- The same tone in the same minute at several houses, louder toward the source and checked against ASOS wind direction, points to a source as no single meter can.
- Each morning: a night timeline, hours over the local limit, tonal hours, and a PDF quoting the actual ordinance.

## Technical approach
- ESP32-S3 plus an Infineon IM69D130 PDM MEMS mic (roll-off near 28 Hz) and windscreen, about $60 in parts; a 'pro' version runs a calibrated USB measurement mic on a Pi Zero 2 W.
- Firmware computes IEC 61260-style bands on the device and uploads one spectrum per second; audio is off by default, and optional 10-second clips are low-passed at 200 Hz so speech is unintelligible.
- TimescaleDB server; per-node offsets from one night beside a rented Class 1 meter; a daily hash-chained log for custody.
- The hard part: wind and rain pollute exactly the low bands that matter, so the device detects wind (two-mic incoherence), radar gates rain, and contaminated minutes are flagged.

## v1 scope (humiliatingly small)
- 10 hand-built nodes on one street near one source.
- A nightly email with a C-minus-A chart and the top tone, plus one PDF a week.
- Calibration against one rented Class 1 meter.

## Out of scope (for now)
- Infrasound below 20 Hz, vibration, certified IEC 61672 instruments, counting drone overflights (DroneAware does that).

## Risks & unknowns
- A DIY sensor isn't type-approved: it shows when and where to bring a certified meter, and an expert may still need to vouch for it.
- Who pays: neighborhood groups crowdfunding $150 nodes, plaintiff firms in nuisance class actions, small cities commissioning studies like Shakopee's. Operator-funded dashboards would cost independence.
- Privacy, plus HOA rules about outdoor sensors.

## Done means
Ten nodes run 30 nights, each within 2 dB of the Class 1 meter in every band from 31.5 Hz up on calibration night; at least one tone is flagged at three or more homes simultaneously; one resident files the weekly PDF with a code officer, council or attorney.
