## Overview
A per-job tool for electricians, HVAC contractors and EV-charger installers adding big electric loads to existing homes. Upload the customer's Green Button file, get a permit-ready NEC 220.87 measured-load calculation. Community choice aggregators and utilities that fund electrification are the second buyer, licensing it territory-wide.

## Problem
A heat pump, induction range or Level 2 charger usually triggers the standard dwelling calculation (NEC 220.82/220.83), which assumes heavy simultaneous use. Many 100 A and 125 A houses then "need" a service upgrade: often $3,000 to $10,000, plus a utility queue that can run for months. The code also allows sizing from what the house actually drew: a year of demand data, the highest 15-minute peak, times 125%, plus the new load, against the service rating. One California analysis of 22,000+ homes' meter data found 86% peak under 50 A. Silicon Valley Clean Energy's service-optimization guide tells contractors to use Green Button or UtilityAPI data, but a search found no tool that does it end to end.

## How it works
1. The homeowner uploads their utility's Green Button "Download My Data" file: up to 13 months of 15-minute or hourly readings.
2. Spare Amps converts intervals to demand (15-minute kWh × 4 = kW), takes the highest peak of the last 12 months, converts it to amps at 240 V, multiplies by 1.25, and adds the new equipment's nameplate current.
3. A one-page PDF shows the peak and its timestamp, the 220.87 arithmetic, remaining headroom and a 12-month demand heatmap. On a "no," it lists the code's cheaper alternatives: a listed load-management system (NEC 750.30) or a lower-amperage heat pump.

## Technical approach
- Next.js, Postgres and an ESPI/Green Button parser; UtilityAPI later for authorized pulls.
- Data model: `job(id, service_amps, voltage, new_loads[])`, `interval(meter_id, start, seconds, kwh, direction)`, `calc(job_id, method, peak_kw, peak_at, headroom_a)`.
- Hard part 1, hourly-only utilities: hourly averages hide 15-minute peaks. Fit a conservative hour-to-15-minute peak factor on homes with both resolutions and label it, or route the job to the 30-day path with a $60 clamp-on logger (Emporia Vue class).
- Hard part 2, net metering: solar hides load whenever the house exports, and the code bars the shortcut for PV or peak shaving (check the adopted edition). v1 refuses solar homes.
- Hard part 3, phase imbalance: the meter sees total energy, but breakers trip per leg. v1 assumes balanced 240 V loads and sends houses heavy on 120 V loads to the logger path.
- Removed equipment is never credited: conservative, and what inspectors expect.

## v1 scope
- Single-family, 120/240 V single-phase, no solar
- Green Button file upload only
- One PDF per job, $29 via Stripe Checkout
- Five pilot electricians in one community choice aggregator's territory

## Out of scope (for now)
- Three-phase commercial, multifamily feeders, solar and battery homes, permit e-filing, selling load-management hardware

## Risks & unknowns
- Some inspectors accept only the standard calculation; collect sign-offs county by county and publish an acceptance map.
- Utilities vary in interval resolution, history length and export format.
- A wrong "yes" could overload a service. The PDF is a calculation aid signed by the licensed contractor, not an engineering stamp.

## Done means
- On 20 real Green Button files from three utilities, peak and headroom match a spreadsheet hand calculation exactly.
- At least one AHJ accepts the PDF on a real permit.
- At least one pilot job skips a quoted service upgrade.
