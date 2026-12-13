> **Spotted in the news:** PBS on what led to the hospital antiseptic-wipe shortage, and APIC and SHEA's late-November call for coordinated action on 2% chlorhexidine cloths, which tells hospitals to prioritize high-risk patients but not how to do it on a Tuesday.

## Overview
A daily allocation sheet for hospital infection prevention teams during a shortage, starting with 2% chlorhexidine gluconate (CHG) bathing cloths. It turns the team's written tier policy into a per-unit list each morning: who gets CHG, who switches to the alternative, and how long stock lasts.

## Problem
PBS this week traced the hospital antiseptic-wipe shortage. In late November APIC and SHEA called for coordinated action on 2% CHG cloths, and their HIPAG group's interim considerations tell hospitals to inventory, conserve and prioritize by patient risk, while declining to call any substitute equivalent. Daily CHG bathing is how ICUs hold down central-line bloodstream infections (CLABSI) and MRSA; AHRQ puts a CLABSI at roughly $48,000, and the rate counts against hospitals in CMS's HAC Reduction Program. Today the policy lives in an email, the stock in supply rooms nobody counts, the census in the EHR. One unit hoards while another runs dry on a Saturday, and nobody knows what date the ICU runs out.

## How it works
- Each morning it ingests a device list (unit, bed, ICU status, central line and line-days, MRSA, VRE or C. auris flags, scheduled surgeries), unit pack counts from a 30-second form, and inbound shipments with promised dates and the supplier's fill history.
- It applies the hospital's tier policy. Template: Tier 1 ICU central lines; Tier 2 other central lines and colonized patients; Tier 3 remaining ICU; Tier 4 pre-op; everyone else gets the chosen alternative.
- By 7 a.m.: a per-unit pull list by bed, a days-of-supply curve, and the date each tier gets dropped if the next shipment slips one, two or four weeks.
- Rebalancing: move 40 packs from 5 East's surplus to the short MICU.
- Weekly: compliance from a flowsheet export, and CLABSI or MRSA events against baseline, for the quality committee.

## Technical approach
Python, Postgres, a small web UI. v1 data arrives as CSV, since most EHRs can schedule a lines-drains-airways report and an isolation-flag report; FHIR waits, because central lines are flowsheet rows rather than clean resources in most builds. Supply is the genuinely hard part: par systems record restocks, not counts or consumption, so truth is a unit-secretary count plus a burn-rate model (census times bathing frequency), reconciled whenever the two disagree. The tool only applies the team's own written policy and shows its reasoning per bed, keeping it non-device clinical decision support.

## v1 scope
- One hospital, ICUs and step-down units only
- CSV upload of the line list plus a phone count form
- One editable tier policy; pull list as PDF and email
- Days-of-supply chart with slip scenarios

## Out of scope (for now)
EHR write-back, automatic purchasing, inter-hospital transfers, other scarce items like blood culture bottles or IV fluids (the obvious v2), substitution advice.

## Risks & unknowns
Shortages end, so CHG alone is a few months of demand; this has to become a generic shortage mode for whatever runs out next. Infection prevention budgets are tiny, so the buyer is likelier system quality or supply chain, at $1,000-2,000 a month per hospital. IT security review can outlast the shortage, hence CSV. Epic could ship a report that does 60% of this.

## Done means
At one pilot hospital for 30 days: the pull list goes out by 7 a.m. daily, at least 95% of Tier 1 patients are documented as CHG-bathed, no ICU stocks out, and the projected run-out date lands within two days of the actual one.
