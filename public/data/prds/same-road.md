> **Spotted in the news:** The syndicated story on farm-animal vets who feel they can't retire (Your Valley, WV News, Killeen Daily Herald, goSkagit), read against a record 243 USDA vet-shortage areas and June's Texas screwworm case.

## Overview
Route-day booking for rural large-animal vets: the vet posts the day they will work an area, small producers along it book routine work into it, and the software orders the stops, decides who fits, and splits the farm-call fee by each stop's detour.

## Problem
Vets who feel they can't retire are the visible end of a squeeze. USDA lists a record 243 veterinary shortage areas for 2026, and a farm call bills $45-$150 in travel alone before anyone touches an animal. Driving 40 minutes to vaccinate three goats loses the vet money, so those calls get declined. The producers can't just go without: since FDA's GFI #263 took effect in June 2023, medically important livestock antibiotics need a prescription, and so a valid vet-client-patient relationship (VCPR). June's New World screwworm case in Zavala County, Texas, the first since 1966, piled inspections onto the same thin roster. Windshield time is the one cost a vet can cut without working longer days.

## How it works
- The vet defines a route day: area, hours, minimum booked revenue for the day to run, and a procedure menu with durations (herd visit, vaccines, Coggins draw, health certificate, pregnancy check, castration).
- Producers book by SMS or web: pin the gate, list animals and needs.
- 48 hours out, a solver picks the stops that maximize revenue per drive-hour, orders them, and quotes each farm its share.
- Split: an equal slice of the base loop plus each stop's own marginal detour, capped below a solo call. The farm on the county road pays $12; the one up a gravel spur pays $40.
- Card holds make no-shows pay; farms that don't fit roll to the next route day.
- Morning of: a day sheet with ordered stops, gate notes and a load list of doses, tubes and prescriptions.

## Technical approach
Postgres with PostGIS, Twilio, Stripe. Drive times from OSRM on OpenStreetMap; rural gravel roads are badly tagged, so GPS traces from finished route days recalibrate edge speeds. Choosing and ordering stops is a prize-collecting vehicle-routing problem with time windows (OR-Tools). The genuinely hard part is the split: it must feel fair and be stable, so no cluster of neighbors could do better phoning the vet together outside the app. That cost-allocation game can have an empty core, so v1 uses capped marginal-detour shares and logs every complaint. Pilot counties come from NIFA's shortage map crossed with NASS small-herd counts.

## v1 scope
- One practice, one county, one route day a week
- SMS booking plus a map page; the vet approves the solved route by hand
- Detour-based split, card holds, PDF day sheet

## Out of scope (for now)
Emergencies (dystocia, colic), telemedicine, multi-vet scheduling, haul-in clinic days, practice-management integrations.

## Risks & unknowns
Vets may read split fees as discounting; the pitch is more billable stops per mile, and the vet still sets the total. Distribution runs through extension agents, 4-H leaders and feed stores, not app stores. Who pays: a $3 booking fee or 3% of booked revenue. A route day keeps a VCPR current only if it repeats.

## Done means
Over eight weeks in one county, the pilot vet runs at least six route days averaging eight or more stops, drive minutes per stop fall 40% against the vet's own logged baseline, the median producer pays half a solo farm call or less, and 15 producers with no prior vet establish a VCPR.
