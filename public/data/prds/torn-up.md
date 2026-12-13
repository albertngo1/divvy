> **Spotted in the news:** KCRG's 'Cedar Rapids residents and businesses frustrated 42nd Street is still closed for construction', a complaint that recurs wherever a city rebuilds a commercial street and the shops along it absorb the cost.

## Overview
Torn Up lets a city economic-development office or business district pay construction relief based on measured loss, with no application. Each shop on a closed street links its card reader once; Torn Up estimates what it would have sold without the dig and produces a monthly payout file.

## Problem
Road rebuilds close shopping streets for months, and the shops on them carry the cost; KCRG's story on Cedar Rapids' 42nd Street, still closed, is the latest. Cities budget for relief, but they pay it out in ways unrelated to loss:
- Fort Collins pays a one-time $2,500 or $5,000 against receipts for promotion, cleaning or payroll.
- Salt Lake City has capped grants at $3,000.
- San Antonio has offered up to $35,000.

Montreal comes closest. It pays up to $40,000 a year once gross profit falls more than 5%. But it requires financial statements, tax returns and notices of assessment, so a shop hurt in May waits until its fiscal year closes. The neediest shops have no bookkeeper for grant forms. And nobody measures what a six-week overrun cost the street.

## How it works
1. The city draws the impact zone and closure phases, then sets a rule, e.g. 50% of loss above a 10% deductible, capped at $4,000 a month.
2. Each shop connects Square, Clover, Shopify POS or Lightspeed, or a bank account via Plaid if it runs on cash. Only daily totals are read.
3. The counterfactual is the shop's sales in the same weeks last year, scaled by this year's swing in a control pool of similar shops far from any closure.
4. Each week, the shop sees its estimated gap with an error band. The city gets the payout file, the corridor's loss to date, and the loss on days past the contractor's deadline.

## Technical approach
- **Stack:** Postgres, a Python worker, merchant OAuth to Square, Clover, Lightspeed and Shopify POS, and Plaid Transactions for deposits.
- **Data model:**
  - business, daily_sales
  - zone (geometry, phases)
  - exposure (frontage, side street, lost parking)
  - baseline_week (expected, low, high)
  - gap_week, payout_rule, payout
- **The hard part:** a counterfactual that is fair and hard to game. It must handle shops already sliding before the dig, sales drifting to delivery apps, new shops with no history, and volume moved to a second location. Torn Up measures its error on pre-closure placebo weeks and pays only the gap beyond it.

## v1 scope
- One corridor, one partner, 15–30 shops
- Square and Clover only, plus a 20-shop control pool
- A weekly gap email to each shop
- A monthly CSV the city pays through its existing grant process; Torn Up moves no money

## Out of scope (for now)
Moving money, foot traffic, insurance, Toast (partner-gated), suing contractors, a second city.

## Risks & unknowns
- **Who pays:** city budgets, roughly $15–40k per corridor; a business improvement district buys faster than a city.
- **Privacy:** shops may balk at showing sales to city hall. The city sees payouts, not raw sales.
- **Legal:** gift-of-public-funds rules need objective eligibility; each city attorney must agree.
- **Coverage gaps:** cash businesses and Toast restaurants are underserved at first.
- **Prior art:** Placer.ai sells cities visit estimates for planning. Nothing found ties measured sales loss to automatic payment.

## Done means
- **Backtest:** on a past closure in the partner city, placebo-week median error is under 8% of weekly sales.
- **Live:** 15 shops connect, the grants office accepts the first monthly file, and every shop is paid without a form.
