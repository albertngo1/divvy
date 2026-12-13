> **Spotted in the news:** PBS's “Trump signs bill that keeps the government open and averts shutdown”: the Dec. 12 stopgap funds most agencies only to March 19, 2027, at least the fourth funding cliff since September 2025, and two of those cliffs became shutdowns.

## Overview
Lapse-readiness and cost-recovery software for small federal contractors: 8(a), SDVOSB, WOSB and HUBZone primes and their subs, usually 5-150 people with no contracts department. Before a funding cliff it shows which contracts are exposed. During a lapse it logs idle costs. Afterward it drafts the request for equitable adjustment (REA) before the deadline.

## Problem
The Dec. 12 stopgap ([CNBC](https://www.cnbc.com/2026/12/12/trump-signs-funding-bill-to-avoid-government-shutdown.html), [Time](https://time.com/article/2026/12/12/trump-signs-stopgap-funding-bill-to-fund-government-through-march/)) gives VA, military construction and Congress full-year money but funds everything else only to March 19, 2027. That is at least the fourth cliff since September 2025, and two became shutdowns (one lasted a record 43 days). Each time, a small contractor guesses whether its DHS help-desk team on a closed federal site stops on day one while its VA task order keeps running. Contractor staff aren't routinely made whole like furloughed federal workers, so the firm carries idle payroll or loses cleared people.

Some of it is recoverable, with paperwork. Under the Stop-Work Order clause (FAR 52.242-15) the contractor must assert its claim within 30 days after the stoppage ends, and standby overhead (the Eichleay formula) needs proof recorded at the time. Law-firm alerts ([Latham, Dec. 8](https://www.lw.com/en/insights/preparing-for-a-potential-government-shutdown-practical-steps-for-federal-contractors)) say 'track costs separately.' A 20-person firm on QuickBooks rarely does, and the window closes.

## How it works
1. Enter your UEI. The tool pulls active prime awards from USAspending (agency, period of performance, obligations, place of performance). Subs add their prime contract by hand.
2. Each award gets its appropriations bill and status (full-year, or CR to March 19), the kind of money behind it (one-year, multi-year, no-year), and an on-site flag.
3. One card per contract: likely continues / at risk on day one / ask the CO, plus a drafted letter asking the contracting officer for direction.
4. Runway: weekly payroll per contract becomes a weekly idle cost and a credit-line figure.
5. During a lapse: a 60-second daily check-in (idle hours, standby status, CO messages, receipts).
6. After: the 30-day clock starts; the tool drafts the claim letter and REA, with Eichleay math, for an attorney or accountant to review.

## Technical approach
TypeScript + Postgres. Data: the USAspending API (`spending_by_award` by recipient, `awards/funding`) and 'Account Breakdown by Award' (File C) downloads for Treasury-account availability; the SAM.gov entity API; a hand-kept account-to-bill table; OMB-hosted agency lapse plans. Clause numbers are parsed from an uploaded contract PDF. Data model: Contractor → Contract → FundingLine → LapseEvent → DailyLog → CostItem. The hard part: public data lags a month or more and never shows incremental funding or clauses, so every card must separate known from guessed.

## v1 scope
- UEI in, awards out, each with its March 19 status and an on-site flag
- PDF exposure report
- Manual daily idle-cost log + REA template with Eichleay math
- Primes only

## Out of scope (for now)
Legal advice or claim filing, accounting integrations (Unanet, Costpoint, QuickBooks), grants, state and local contracts.

## Risks & unknowns
Demand spikes before each cliff and vanishes between them: charge per event (~$199) or distribute through APEX Accelerators, which already advise small contractors free. Full-year bills could make March moot. Mistakes carry legal weight; the CO's direction always overrides the card. Subcontract data is thin, so subs stay manual. GovCon law firms and accounting suites compete for the REA half.

## Done means
For 10 real small-contractor UEIs, every active prime award shows the correct March 19 status (hand-checked) in under 2 minutes. For a mock 10-day lapse, a GovCon attorney rates the generated REA package 'fileable with edits' in 3 of 3 cases.
