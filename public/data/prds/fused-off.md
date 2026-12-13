## Overview
A single-player browser tycoon for hardware nerds. You run product planning at a CPU maker: each quarter **real wafer maps** come off the line, and you decide what each die becomes, what it costs, and how many perfectly good cores you're willing to kill.

## Problem
Hardware tycoons treat a chip as a slider and skip the industry's best decision: one die sold as five products. Binning and artificial segmentation are why AMD's Phenom II X3s unlocked into quad-cores (2009) and why Intel sold a $50 card in 2010 that switched on Hyper-Threading and L3 already sitting on the Pentium G6951. With Wikimedia warning that hardware costs are skyrocketing, scarce silicon deserves a toy.

## How it works
1. **Floorplan:** 4 cores + L3, or spend area on a spare core (Cell's trick: 7 of 8 SPEs enabled in the PS3).
2. **Wafer sort:** each quarter draws maps from WM-811K. Real defect patterns (edge ring, center, scratch, donut) decide which dies fail; a smoothed defect field picks which *blocks* inside each die are dead; a radial speed field sets clock bins.
3. **SKU ladder:** up to 4 products (cores, cache, clock, price); every die goes to the most profitable one it qualifies for.
4. **Market:** segment demand curves, rival launches, carrying cost.
5. **The squeeze:** yield learning lowers defect density every quarter, so broken dies run out just as the cheap part sells best. You down-bin perfect dies by **eFuse** (free, BIOS-reversible), **laser cut** (per-die cost, a quarter's delay) or a **small die** (millions, three quarters).
6. **Unlocker meter:** the more perfect dies hide in the cheap part, the faster forums notice; flagship demand falls by the unlock success rate, and broken dies 'unlocked' come back as RMAs.

## Technical approach
- **Data:** WM-811K (Wu, Jang & Chen, IEEE TSM 2015): 811,457 die-level pass/fail maps from about 46,393 real lots, 172,950 labelled into 9 classes. Ship about 5,000 maps stratified by pattern, packed 2 bits per die.
- **Block failures:** Gaussian-smooth failed dies into a density field D(x,y); a block of area A survives with negative-binomial yield (1 + D·A/α)^−α, α fitted to the maps' clustering; failed dies lose at least one block, sampled by area.
- **Yield learning:** D ∝ cumulative wafers^−b.
- **Binning:** greedy by margin, rebalanced against forecast as a small min-cost flow in a Web Worker.
- **Unlockers:** Bass diffusion triggered by the share of perfect dies per cheap SKU.
- **Stack:** TypeScript + Canvas, no server, localStorage, seeded daily runs.
- **Hard part:** balancing, so neither fuse, laser nor small die dominates.

## v1 scope (humiliatingly small)
- One fixed floorplan, 12 quarters, 2,000 real maps
- 3 player-priced SKUs; fuse vs laser only
- Unlocker meter with one forum event
- End screen: margin and a count of the perfect cores you killed

## Out of scope (for now)
Floorplan editor, server/OEM segments, the paid-unlock era (Intel On Demand), rival AI.

## Risks & unknowns
- WM-811K has no sub-die or speed data; block failures and clock bins are modelled, and the game says so.
- Redistribution terms are unclear; fallback: ship a defect generator fitted to the maps.
- Could feel like a spreadsheet; the wafer-sort animation must carry the fun.

## Done means
- On a fixed seed, a 12-quarter run takes under 25 minutes and every die on 2,000 real maps lands in a bin.
- With no intervention, perfect dies exceed half of the cheapest SKU by quarter 8.
- An automated test shows fusing instead of laser-cutting for one quarter lowers flagship sales two quarters later.
