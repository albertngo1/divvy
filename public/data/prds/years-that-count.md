> **Spotted in the news:** Education Week's 'Most Teachers Will Never Earn a Median Wage Even After Decades in the Classroom' (on NCTQ's Dec 2026 report): pay rises mainly by staying put, and caps on credit for outside years quietly tax the teachers who move.

## Overview
Years That Count is a free salary-placement calculator for teachers weighing a move. Enter your years, degree and credits, and it shows where every district within your commute would place you, your day-one pay, and the move's ten-year value, with each number linked to its contract clause.

## Problem
Education Week (Dec 11, 2026) reports an NCTQ finding: reaching $83,000, the median for full-time workers with a bachelor's degree, usually takes a teacher 16 to 20 years. Bachelor's-only teachers never get there in over two-thirds of the districts studied, and early-career pay misses a living wage in over a third.

Schedules reward staying, so an underpaid veteran's obvious move is the better-paying district nearby, where a second tax hits: caps on credit for outside experience.
- One sample clause gives full credit for six years and half credit for four more.
- In 2016, EdSource reported that Elk Grove raised its cap from 10 to 15 years to lure veterans, and San Jose dropped its cap and matched prior salary instead.
- San Francisco gives year-for-year credit for verified experience.

None of this is in a job posting, and placement waits on HR verifying service records, sometimes after the offer is accepted. A veteran placed six steps low loses that money every year until retirement, and the district never learns its cap cost it the hire.

## How it works
1. The teacher enters a work history: full-time years per district, out-of-state, private or charter years, degree, and units past the degree.
2. For each district in range, a rules engine applies that district's credit policy and lane requirements. It returns entry step and lane, day-one salary, ten-year pay versus staying put, and years to $83k.
3. Each row links to its contract page and lists what's negotiable and which verification forms to request before signing.
4. A shareable regional table of credit caps gives unions and HR a bargaining comparison.

## Technical approach
- Sources: salary schedules and credit clauses in collective bargaining agreements and board policies (PDFs on district and union sites); NCTQ's contract database for large districts; California's J-90 salary filings (C-90 from 2025–26) as a statewide cross-check.
- Extraction: pdfplumber/camelot tables plus human QA; an LLM drafts each credit rule from contract text and a person verifies it.
- Data model: district, schedule (year, step, lane, salary), lane_rule, credit_rule (full-credit cap, partial years and ratio, out-of-state and private treatment, maximum entry step), source (url, page).
- The hard part is encoding contract language faithfully: clauses like "up to 10 years at the discretion of HR," service-year definitions, and contracts that change mid-year. The tool must show a range rather than invent one number.

## v1 scope
- Sacramento region, 30 districts, current-year contracts entered by hand
- No accounts, nothing saved
- One page: inputs, a ranked table, a contract link per row

## Out of scope (for now)
Pensions and benefits, stipends, job listings, negotiating for teachers, other regions.

## Risks & unknowns
- Who pays: free for teachers. Revenue could come from union affiliates buying bargaining comparisons, or districts that credit every year paying to say so; EdJoin, where California districts already post jobs, makes paid listings a hard sell.
- Contracts change yearly.
- An error could steer a career decision, so every result carries its source and an estimate label.

## Done means
- For 10 test profiles built from teachers who actually moved, placements match their real placement letters within one step in at least 90% of cases.
- 200 teachers use it during the spring hiring season.
