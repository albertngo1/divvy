> **Spotted in the news:** USA Today's 'Don't scan that QR code' quishing warning, the latest in a 2026 run of fake-sticker alerts from Mississauga, Kelowna, Vancouver, Auckland and Ann Arbor.

## Overview
Not Our Code is a detection-and-sweep tool for municipal parking departments and private operators. It watches the city's own payment, enforcement and appeals data for the fingerprint a fake QR sticker leaves, ranks the meters to inspect each morning, and gives officers a phone scan that checks every code on a pay station against the city's allowlist.

## Problem
USA Today's "Don't scan that QR code" is the latest in a steady drumbeat. Mississauga pulled about 80 fake stickers off downtown machines in April 2026, Kelowna found 75 meters tagged in February, Vancouver warned in June about codes imitating PayByPhone, and Auckland Transport followed in September; NYC DOT has run a citywide meter inspection. Victims hand over card details and then still get a ticket, because the city never saw a payment. Cities hear about a wave days later through complaints and appeals, then send staff to walk every meter.

## How it works
A sticker leaves traces the city already holds:
1. Enforcement. Where parking is pay-by-plate, each officer sweep records every plate seen and whether it had a valid session. A sticker diverts some drivers, so a block's unpaid-on-sweep rate jumps while its plate count doesn't. Elsewhere, citations per sweep against paid sessions.
2. Appeals. Disputes saying "I scanned the code" or "paid online", or attaching a receipt from an unknown site, geocoded to the citation.
3. Lookalike domains. Certificate-transparency entries pairing the city's or its vendor's name with "park" or "pay", sometimes registered before the stickers go up.

Each morning it emails a ranked list: "600 block of Main: unpaid 31% vs 12% baseline since Tuesday; three appeals mention QR." The officer's scan mode reads every code on the meter, flags any URL not on the allowlist, and logs photo, GPS and decoded URL as evidence for police and for registrar takedowns. It also lists citations written at confirmed meters during the wave for dismissal review.

## Technical approach
Python and Postgres; CSV or API exports from payment vendors (Passport, ParkMobile, PayByPhone, Flowbird), the enforcement system and the adjudication queue, plus a meter inventory with GPS. Detection is per-block CUSUM on the unpaid-on-sweep rate against a seasonal baseline, boosted by appeal-text matches and certificate hits from crt.sh. Scan mode is an offline PWA using ZXing. The genuinely hard part is the denominator: unpaid rates swing with enforcement intensity and route changes, so baselines are per route and hour, and sparsely swept blocks borrow strength from neighbors.

## v1 scope
- One city, 12 months of history, backtested on one documented sticker incident
- Daily top-10 block email
- Scan-and-check PWA with an allowlist
- Keyword matching on appeal text

## Out of scope (for now)
Automated takedowns, a consumer scanner app, EV chargers and restaurant tables, real-time vendor integrations.

## Risks & unknowns
The signal may be faint where few drivers scan codes, and some waves get scraped off before data accrues. The data sits with vendors under city contracts; cities own it, but extraction varies. A payment vendor could build this itself, so neutrality across multi-vendor cities is the wedge. Buyer: parking departments at about $800 a month, or private operators running many lots.

## Done means
Backtested on a city's documented incident, the detector flags the affected blocks at least 24 hours before the first public complaint, with no more than five false-alarm blocks a week citywide; in live use, officers confirm a sticker at 30% or more of flagged blocks during a wave.
