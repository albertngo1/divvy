> **Spotted in the news:** WCVB's 'Christmas tree farmers fighting to stick around as Mass. loses farmland': when an aging grower sells, the state's main brake is a 120-day town option that only works if someone lines up money fast.

## Overview
Match the Offer is an early-warning and deadline service for Massachusetts land trusts and town open-space committees. It catches every Chapter 61, 61A and 61B notice to sell or convert enrolled land, then turns the town's 120-day option into a dated plan.

## Problem
These current-use tax programs keep farms and woods cheap to hold. In exchange, the town gets a right of first refusal when an owner agrees to sell for houses or commerce, including land that left the program within a year. WCVB's story on Christmas tree farms hanging on as the state loses farmland is the moment this right exists for.

The rules, under c.61A §14:
- **Notice:** goes by certified mail or by hand to the select board, assessors, planning board, conservation commission and state forester.
- **Clock:** the 120 days start the day after the last mailing.
- **Acting:** the town must hold a posted hearing, then buy or assign the option to a nonprofit.
- **Deadline:** it must record that at the registry within the 120 days, or the option is conclusively gone.

In Watermark v. Benea Cranberry, the SJC held that a sent notice can't be withdrawn. In practice, the notice lands on a volunteer board's agenda between dog-license items. Williamsburg's March 2026 guidance has to warn officials not to sign a waiver until its review, including alerting conservation groups, is done. A land trust that learns in week ten has no time for an appraisal, a grant or a town-meeting vote.

## How it works
1. Map every enrolled parcel in a pilot region from assessor use codes (600s, 700s, 800s), with acres, frontage, soils and owner.
2. Weekly, scrape the three boards' agendas and minutes, flagging Chapter 61 items with address, price and buyer.
3. A flagged notice starts the clock and sends subscribed trusts:
   - the 120-day end date
   - the last day to post the hearing
   - the next town-meeting warrant deadline
   - the town's Community Preservation Act balance
   - recent comparable sales
4. Registry filings close the loop: exercise, assignment or nonexercise.

## Technical approach
- **Scrapers:** Python for common town CMSs (CivicPlus AgendaCenter, bare PDF folders) plus OCR. A classifier spots Chapter 61 items, an LLM extracts fields, and a human checks each hit.
- **Data sources:** MassGIS statewide parcels and assessor tables, MassLandRecords instruments, and Community Preservation Coalition balances.
- **Data model (PostGIS):** parcel, notice (mailed, received, price, buyer), clock, outcome (exercised, assigned, waived, lapsed).
- **The hard part is coverage:**
  - Some towns post agendas late or never.
  - Minutes appear weeks later.
  - Registry document types vary across 21 districts.
  - Every miss can be a lost farm, so the service publishes its coverage for each town.

## v1 scope
- 20 towns in Hampshire and Franklin counties
- Agendas for three boards per town
- Parcel map plus the 120-day clock
- Weekly email to two partner land trusts

## Out of scope (for now)
Predicting sales before notice, appraisals, fundraising, other states.

## Risks & unknowns
- **Who pays:** land trusts and the Massachusetts Land Trust Coalition, likely grant-funded at a few thousand dollars a year per trust: a small market.
- **Money:** funding, not information, may be the real bottleneck.
- **Existing channels:** some trusts already hear through relationships.
- **Prior art:** no existing tracker found.

## Done means
- **Backtest:** on 2023–2026 agendas and minutes for the 20 towns, it finds at least 90% of Chapter 61 notices within seven days of first posting.
- **Live:** three notices reach partner trusts with 90+ days left.
