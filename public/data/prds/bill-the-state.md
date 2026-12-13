> **Spotted in the news:** 'Family of slain NYC chef arrives for funeral after joint effort by Trump and Mamdani' (NBC News): Jacky Liang's family needed a presidential visa decision and a $5 million GoFundMe, while most homicide victims' families face the funeral bill alone.

## Overview
Bill the State is a claims desk for funeral homes that bury victims of homicide and other violent crime. At the arrangement conference it files every claim the family qualifies for, assigns payment to the funeral home, and tracks each one until it pays. v1 is Philadelphia.

## Problem
Jacky Liang, the Brooklyn chef beaten to death on the subway on Dec. 4, has a funeral set for Dec. 18. His relatives abroad got visas only after the Mayor called the President, and a GoFundMe for his family passed $5 million. That is the exception. Most families of homicide victims get no viral fundraiser and have days to pay a funeral home roughly $8,000–$15,000 once cemetery costs are in.

States have money for this:
- New York doubled its funeral cap to $12,000 in November 2025 and dropped the police-report requirement for crimes from Dec. 31, 2025 on.
- Pennsylvania's VCAP pays up to $6,500. Since March 2026, Philadelphia adds up to $2,000, and funeral businesses may apply alongside relatives.
- Illinois pays up to $10,000 and can pay the funeral home directly in emergencies.

But the money arrives months later, only after a complete claim, and most victims never see any: an Alliance for Safety and Justice survey found 96% received no compensation. Funeral homes in hard-hit neighborhoods either demand cash up front, so families borrow or crowdfund, or carry the debt and absorb the losses.

## How it works
1. During arrangements, the director runs a 10-minute intake: victim, claimant, relationship, date and type of crime, incident number or other proof.
2. A rules engine lists every source and its cap: state compensation, the city fund, Social Security's $255 lump-sum death payment, VA burial benefits, employer or union life insurance.
3. It pre-fills each application from the funeral home's itemized Statement of Funeral Goods and Services and generates the assignment of benefits.
4. Missing documents (death certificate, medical examiner report, police report) get a checklist and automatic reminders.
5. A status board shows each claim's stage and days outstanding. The family sees only what remains uncovered, and the deposit shrinks to match.

## Technical approach
- Web app, server-side PDF form fill, Postgres, encrypted document storage.
- Program rules stored as versioned data per state and city (caps, deadlines, eligible relatives, required proofs), not code.
- No integrations at first: most programs take portal uploads or mail, so the app produces print-ready packets and logs each submission.
- The hard part: rules change and differ by state, and one error delays a grieving family's money. Every rule carries a source citation and a review date.

## v1 scope
- Philadelphia only: PA VCAP, the city homicide funeral fund, the SSA lump sum
- Three partner funeral homes
- Intake, pre-filled packets, document checklist, status board

## Out of scope (for now)
- Advancing money against pending claims
- Other states
- Non-funeral losses (lost support, counseling)
- Integration with funeral-home management software

## Risks & unknowns
- **Who pays**: a $100–$200 per-case fee from funeral homes, weighed against months of unpaid balances. City victim-services offices could sponsor.
- Some programs require the claimant's own signature or an accredited advocate; partner with the DA's victim services unit.
- Some funeral homes already handle these claims well.
- The data is extremely sensitive; access controls and retention limits come first.

## Done means
At three Philadelphia funeral homes, 20 consecutive homicide funerals have every eligible claim filed within 7 days of arrangement, none returned for missing documents, and median days-to-payment recorded against each home's prior year.
