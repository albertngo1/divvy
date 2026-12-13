## Overview
An animated, explorable atlas of the two prices the US State Department puts on living abroad: the post hardship differential (conditions far worse than at home) and danger pay (war, terrorism, unrest). Both are a percentage of base salary, capped at 35%. For foreign-policy nerds, Foreign Service families weighing a bid list, and readers of Asterisk's "How Diplomats See the World."

## Problem
State republishes both tables every two weeks as plain HTML on allowances.state.gov. The hardship page has about 795 rows, up to the 35% cap that Kabul, Mogadishu, Moscow and Havana all sit at today; danger pay has 79 rows. Each page lists biweekly "Previous Rates" snapshots back to 01/05/1997. That is a thirty-year, government-graded record of where life got harder, and nobody has drawn it. The nearest thing, GAO-17-715's interactive, maps dollars per country one fiscal year at a time (FY2011–2016).

## How it works
- A world map, one dot per post: size is hardship percent, a red ring is danger pay.
- A scrubber from 1997 to today over a "seismograph" strip counting posts on danger pay at each date.
- Press play and the map advances two weeks per frame: crises ignite as rings, slow decline swells as dots.
- Click a post for step charts of both rates with every change date.
- A movers panel ranks the biggest raises and cuts inside any window brushed on the strip.

## Technical approach
- Scraper (Python, httpx, selectolax): walk the Previous Rates lists on `/Web920/hardship.asp` and `/Web920/danger_pay_all.asp`, about 1,560 pages, half an hour at one request per second; Wayback captures fill failed dates.
- Store changes, not snapshots: `rate_change(post_id, kind, pct, effective_date, footnote)`; rates move rarely, so ~600k cells collapse to tens of thousands of events.
- Post identity is the hard part. Names drift (Bombay to Mumbai, Rangoon to Yangon), countries split (Serbia and Montenegro, 2006; South Sudan, 2011), and "Other" rows mean the rest of a country. `post(post_id, country, name, lat, lon, aliases[])` is geocoded with GeoNames plus a hand-kept override CSV; "Other" renders as a faint country fill.
- Many danger-pay rows show "View" because the rate covers only some agencies or districts; the footnote becomes a `scope` string shown on hover.
- Front end: Vite, MapLibre GL and deck.gl, fed by one ~1 MB gzipped JSON with a precomputed time index. Cloudflare Pages; a weekly GitHub Action appends each new table (the current one took effect 12/13/2026).

## v1 scope
- Hardship and danger pay only, 1997 to today
- Map, scrubber with play, click-for-history
- Top-20 movers for a brushed window
- Hand alias CSV for the 50 messiest renames

## Out of scope (for now)
- Cost-of-living allowance, per diem, housing
- The UN's A-to-E hardship classes side by side
- Staffing weights, ambassador overlays, event annotations

## Risks & unknowns
- Old snapshots may 404 or use different HTML, and Wayback coverage of biweekly dates is unknown.
- A misread footnote becomes a false spike.
- The rates are State's bureaucratic judgment, built from questionnaires posts fill in, not ground truth. The UI must say so.

## Done means
- Scrubbing 1997 to 2026 animates every post at 60 fps on a 2020 laptop.
- For 25 random posts, the latest step-chart value matches today's live table.
- At least 95% of snapshot dates since 1997-01-05 parse; the missing ones are listed on an About the Data page.
