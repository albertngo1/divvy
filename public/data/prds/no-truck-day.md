> **Spotted in the news:** AFR's “Woolworths’ ‘temporary’ supply gaps hide real damage caused by hack”, which echoes UNFI's June 2025 attack, when co-ops and independents that buy nearly everything from one wholesaler went short for a week or more.

## Overview
A backup-ordering planner for independent grocers and food co-ops that depend on one main wholesaler. Setup takes an afternoon. Normally it's a quiet second price list; the day the wholesaler goes dark, it's the store's order desk.

## Problem
This week a cyberattack shut Woolworths' online ordering; the AFR says 'temporary' supply gaps hide real damage, and [Beef Central](https://www.beefcentral.com/news/woolworths-hack-now-disrupting-beef-supply-chain/) reports slaughter dates pushed back. The US version hit small stores hardest. In June 2025 UNFI shut its network after an intrusion, and its warehouses fell back to handwritten orders. Many of the ~30,000 stores it supplies, including co-ops like Seward in Minneapolis, ran short of dairy, frozen food and produce for a week or more ([Star Tribune](https://www.startribune.com/unfi-cyberattack-hack-cub-lunds-byerlys-whole-foods-kowalski-seward-coop-stock-empty-shelves-grocery/601371254)). National Co+op Grocers asked UNFI to keep top sellers flowing; a New York chain hunted for backup suppliers mid-crisis. UK grocers M&S and Co-op were hit that spring too.

An independent buying 70-80% of its packaged goods from one wholesaler has no credit account open elsewhere (opening one takes days), no idea which items run out first, and no table matching its item codes to anyone else's. Every outage day costs sales and sends regulars to the chain across the street.

## How it works
1. Setup: upload 13 weeks of item sales from the register system plus the wholesaler's item file; the tool picks the ~300 items that matter most by margin dollars and basket share (milk, eggs, bread, bananas, yogurt).
2. Matching: link each barcode to backup sources: a second distributor's price list, vendors who already deliver straight to the store (bread, milk, chips), cash-and-carry warehouses, and an acceptable substitute brand.
3. Readiness: a checklist to open two backup accounts and keep them active (quarterly reminder).
4. Outage mode:
   - a 40-minute phone-scan count of the top items
   - days until each item runs out
   - orders split by source, respecting case sizes, minimum orders and delivery days
   - a van shopping list for cash-and-carry
   - shelf signs explaining substitutes
5. Drill: 'Tuesday's truck didn't come,' replayed against last month's sales.

## Technical approach
Python + Postgres. CSV import from register systems common at independents (ECRS Catapult, LOC, NCR Counterpoint); backup distributors' EDI 832 price catalogs; past invoices for last-delivery quantities; barcode normalization so units, cases and code formats (UPC-A vs. GTIN-14) line up. A simple allocator ranks items by days-until-empty × margin within each supplier's limits. The hard part is the matching table: pack sizes differ, store brands have no twin, and backup price lists go stale weekly.

## v1 scope
- One co-op, top 200 items
- One second distributor + one cash-and-carry
- CSV in, printable order sheets out
- One practice drill

## Out of scope (for now)
Forecasting fresh food, automated electronic ordering, contract negotiation, payments.

## Risks & unknowns
- Grocers rarely pay to prepare for rare disasters, so the everyday draw must be price comparison; co-op federations or cyber insurers could sponsor it.
- A backup distributor funding it to win customers would be a conflict of interest.
- Main-wholesaler contracts may penalize buying elsewhere (check force-majeure terms).
- In a regional outage every store rushes the same backup, so capacity isn't guaranteed.

## Done means
In a drill on a real co-op's data:
- within 15 minutes, split orders cover ≥80% of top-200 revenue, all from suppliers where the store has an open account
- a store manager says they would send those orders
- a one-week replay of past sales shows empty-shelf hours on top items cut ≥50% vs. no plan
