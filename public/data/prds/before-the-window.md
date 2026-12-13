> **Spotted in the news:** The Milwaukee mosque shooting whose victim was on a first day as a volunteer security guard (Washington Post, NPR), set against FEMA's $300M FY2026 Nonprofit Security Grant Program and its ten-day state windows.

## Overview
Before the Window is a year-round readiness tool for small houses of worship (mosques, storefront and Black churches, gurdwaras, temples, synagogues outside a federation's grant office) applying to FEMA's Nonprofit Security Grant Program (NSGP). It does the slow prerequisites months ahead, then alerts the board the hour their state's window opens, with a draft Investment Justification ready.

## Problem
The man killed at the Milwaukee mosque this week was working a first day as a volunteer security guard (Washington Post, NPR). That is how many small congregations guard their doors: volunteers, no budget. NSGP exists for exactly this, with $300M in FY2026 for cameras, alert systems, gates, lighting, access control and training, but the money flows through state agencies with short windows: Virginia's ran July 1-10, 2026, and Maine's subapplicant deadline was July 16. A first-time applicant needs a SAM.gov registration whose entity ID matches the application (Pennsylvania requires the same name and address), a vulnerability assessment from police or CISA's House of Worship self-assessment, documented threats, and quotes: weeks of work that won't fit in ten days. NPR reported only about a third of 2024 applicants were funded. A congregation with a diocese or federation gets help; a 60-family mosque often gets an integrator offering to write the grant free in exchange for the camera order. Washington says FY2027 outreach starts in February.

## How it works
- Window radar: tracks every state agency's NSGP page, works out urban-area versus state-track eligibility from the address, and texts the board when a window opens.
- Prerequisite clock: checks SAM.gov status and expiry through the public Entity API, flags name and address mismatches, and walks the treasurer through registration in February rather than July.
- Assessment walk-through: a phone-guided version of CISA's self-assessment that photographs each entrance, light and sightline and produces a vulnerability list.
- Threat log: dated incidents with police report numbers, stored privately, feeding the threat section without inventing anything.
- Fix list to draft: each vulnerability mapped to an allowable cost category with neutral price ranges, assembled into the state's format within its character limits.
- Nudge: ask your police department whether it applied for DOJ's FY2026 houses-of-worship overtime grant.

## Technical approach
Next.js, Postgres, Twilio. A scraper per state agency page (about 56) with human verification of every date; the SAM.gov Entity Management API; FEMA's NOFO and Authorized Equipment List as structured data; FFATA subaward records from USASpending showing which nearby organizations were funded and for what. LLM drafting is constrained to facts the congregation logged. The genuinely hard part is 56 state processes, forms and portals that change every year.

## v1 scope
- Two states, Wisconsin and Virginia
- SAM status check, window alert, CISA photo walk-through
- Template filler exporting .docx
- 20 congregations recruited through two umbrella organizations

## Out of scope (for now)
Submitting on anyone's behalf, a vendor marketplace, post-award compliance (procurement rules, environmental and historic review, reimbursement tracking).

## Risks & unknowns
Federal program politics and grant conditions shift yearly, and some mosques are wary of DHS programs after years of surveillance. Funding rates cap outcomes. NSGP pays by reimbursement, so a funded congregation must front the cash. Who pays: umbrella organizations and community foundations; congregations won't pay much.

## Done means
For the FY2027 cycle, at least 20 pilot congregations have an active registration, a completed assessment and a draft before their window opens; 15 submit within 72 hours of opening; their award rate is reported against their state's overall rate.
