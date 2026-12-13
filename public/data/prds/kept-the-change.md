> **Spotted in the news:** The Philadelphia Citizen's 'Either Fix the Sheriff's Office, or Eliminate It' targets the office that runs Philadelphia's sheriff sales and has paid some former owners their surplus years late; Michigan's version of the same leak let counties keep about $125 million of owners' surplus from 2020-2023 foreclosures.

## Overview
Kept the Change is an outreach and paperwork service for legal aid groups and housing counselors. It makes sure people losing a home to back taxes claim the surplus the county owes them. v1 runs in one Michigan county, where the claim deadline falls before the auction.

## Problem
Since *Tyler v. Hennepin County* (2023), a government that sells a tax-foreclosed home must return the proceeds above the debt. Many states then built claims processes most owners fail; a January 2026 Pacific Legal Foundation brief names five, Michigan among them.

In Michigan the owner must deliver a notarized Form 5743, by personal service or certified mail, by **July 1**, before auctions that usually run August to October. Next comes a court motion between February 1 and May 15 and a 5% commission to the county.

- Owners who lost homes in 2020–2023 recovered about $26 million; counties kept nearly $125 million.
- In Oakland County in 2022, 196 auctioned properties had surplus to claim. Only 18 owners (9%) filed the form.
- An Iron County owner lost about $25,000 because her on-time form sat in the county mailroom until July 2.

Philadelphia leaks the same way after sheriff sales: one attorney's cases average $25,000–$35,000 and take up to two years to pay. The Philadelphia Citizen's "Either Fix the Sheriff's Office, or Eliminate It" is the latest call to reform the office that runs those sales.

## How it works
1. In April, import the county's list of foreclosed parcels.
2. Estimate each parcel's surplus: market value (2 × SEV, corrected by the county's past auction price-to-SEV ratio) minus taxes, interest and fees.
3. Rank occupied homes with expected surplus over $2,000.
4. Mail, then door-knock, a packet: pre-filled Form 5743, a booked mobile-notary visit, a stamped certified-mail envelope, and the legal aid partner's number.
5. Track every return receipt. Anything undelivered by June 15 gets a second visit or hand delivery.
6. After the auction, pull the sale price; in February, generate the motion packet and remind the owner.

## Technical approach
- Python, Postgres, a small caseworker web app.
- Data: county foreclosure and auction lists (many Michigan counties post on tax-sale.info), the state's per-county auction proceeds tables, SEV from local assessing sites, USPS certified-mail tracking.
- Data model: parcel → owner or heirs → packet events → auction result → motion.
- The hard part: finding the right claimant when the owner has died (heirs, probate), and earning trust from people who already get scam letters about "money owed."

## v1 scope
- One county, one season (April to July)
- Top 150 parcels by expected surplus
- Pre-filled Form 5743, notary scheduling, certified-mail tracking
- One legal aid partner answers the phone

## Out of scope (for now)
- Philadelphia sheriff-sale distribution sheets (phase 2)
- Other states
- Representing owners in court
- Taking any fee out of the claim

## Risks & unknowns
- **Who pays** is unproven: legal aid grants, state bar foundations, or counties that want fewer takings lawsuits.
- Michigan bars transferring the claim (MCL 211.78t(11)), so buying claims to fund the work is out.
- Surplus-recovery firms already mail some owners and may muddy the message.
- Michigan could move the deadline after the auction. That shrinks the market, and it's a good outcome.

## Done means
In one county season, a Form 5743 with a return receipt dated by June 15 exists for at least 50% of parcels whose auction later yields more than $2,000 of surplus (Oakland's baseline: 9%), each logged with its receipt.
