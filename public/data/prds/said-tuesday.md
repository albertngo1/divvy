> **Spotted in the news:** 'Northwest Indiana residents slam NIPSCO storm response, demand accountability and answers' (nwitimes): the Aug 11, 2026 derecho cut power to more than 60% of NIPSCO customers, parts of Gary stayed dark for two to three weeks, and Gary's mayor now wants a statewide rule that utilities publish restoration timelines for every community.

## Overview
Said Tuesday keeps an independent record of utility outage maps. Every ten minutes it saves each map's promises (customers out, cause, estimated time of restoration or ETR) and scores them once power returns. Buyers argue with utilities for a living: consumer advocates, city attorneys, mayors, newsrooms. A free address page tells households how far to trust the ETR on screen.

## Problem
The Aug 11, 2026 derecho knocked out more than 60% of NIPSCO's customers and broke about 1,500 poles (an average storm breaks about 90). Gary was left out of the first restoration plan, and parts of the city stayed dark for two to three weeks. Residents want repayment for spoiled food and medicine; Indiana has opened a formal investigation. Gary's mayor wants a statewide rule that utilities publish restoration timelines for every community.

That rule can't be enforced without a record. Outage maps only show the present. Kubra's Storm Center, which runs many utilities' maps, keeps history only if the utility turns on an optional module. When an ETR slides from Tuesday to Friday, the old promise vanishes, though families planned hotels, generators, insulin and dialysis around it.

## How it works
- A poller saves each map's full outage feed every 10 minutes.
- Outages are binned into H3 hexagons (resolution 8, about 0.7 km²), each keeping customers out over time and every ETR shown.
- When a hex is restored, each ETR it saw is scored as hours early or late, by lead time; hours stuck on 'assessing' with no ETR count too.
- Town, tract and storm rollups turn the Gary-versus-suburbs gap into a chart.
- Address page (illustrative): 'At this stage of past storms, 38% of ETRs held; plan an extra day and a half.'

## Technical approach
- A Python poller on cron writes snapshots to Parquet, queried with DuckDB.
- Kubra's public feed starts at `kubra.io/stormcenter/api/v1/stormcenters/{instance}/views/{view}/currentState` and leads to cluster JSON tiled by quadkey. Each outage's `desc` object holds customers out (`n_out`) and the timing the popup shows. The open-source `kubra` scraper on PyPI already walks the tiles.
- The hard part is identity: outage IDs change, clusters merge and split by zoom, and restored outages vanish. We skip ID tracking by using max-zoom hexes; a hex counts as restored once customers out stays at zero for 30 minutes.
- Census tracts plus ACS income let advocates test equity claims.

## v1 scope (humiliatingly small)
- Five Kubra-hosted Midwest utilities, polled from day one (storms can't be backfilled).
- One static report per storm: a histogram of ETR error by lead time, plus a town table.
- No accounts, no alerts.

## Out of scope (for now)
- Non-Kubra map vendors, SMS alerts, our own restoration forecasts, gas outages.

## Risks & unknowns
- Terms of service: the feeds are public, but a vendor could block us; poll politely, cache everything.
- Dead air: it only proves itself after a big storm.
- Who pays: advocates and city attorneys already pay experts by the hour, so a $2-5k license per storm report is plausible. Newsrooms pay little and households nothing.
- Utilities will say measuring restoration by hex misreads switching. Publish the method.

## Done means
For one real storm with at least 50,000 customers out, the record matches the utility's published peak within 5%, scores at least 90% of restored hexes against at least one ETR, and a consumer advocate or city office confirms the town table is usable in a filing.
