## Overview
An ambient screensaver and browser page that replays the world's weather-balloon network as one synchronized breath. For weather nerds, pilots, and anyone who wants a desktop that is quietly true.

## Problem
The upper-air network is one of science's great coordinated acts: nearly every station releases its radiosonde about an hour before 00:00 and 12:00 UTC, so the planet takes a near-simultaneous vertical snapshot of its atmosphere twice a day. Public views stop at Skew-T charts, station maps, and a functional amateur tracker. Nobody shows the synchronization itself, or the gaps: in March 2025, NWS staffing cuts stopped launches at Omaha, Rapid City, and Kotzebue and cut six other sites to once a day.

## How it works
- A dark world map. Sixty minutes before each synoptic hour, points flicker on as stations release.
- Each balloon rises as a thread for about two hours, drifting with the real wind at each level; color encodes wind speed, so the jet stream shows up as a band of threads all stretching east.
- At the sounding's last reported level the thread flashes (burst) and a faint glint falls.
- Then about ten hours of stillness, broken by scattered off-cycle launches.
- Held breaths: a station that reported on at least 90% of cycles over the past year but sent nothing this cycle gets a dim ring; hovering shows its last ascent date.
- Two modes: Clock (the latest complete cycle replayed at real speed, aligned to the time of day) and Breath (the last 24 hours in 90 seconds).

## Technical approach
- Data: NOAA NCEI's Integrated Global Radiosonde Archive v2 (station list plus per-station year-to-date files, refreshed daily) gives elapsed time, pressure, geopotential height, temperature, and wind per level. The University of Wyoming sounding archive is a fresher fallback. SondeHub's open telemetry API supplies real GPS tracks where amateurs received a flight, used to validate the reconstruction.
- Tracks: integrate u/v winds over elapsed time between levels (assume 5 m/s ascent where time is missing), converting metres to degrees with a latitude correction.
- Expected-launch model: per station and synoptic hour, the share of the trailing 365 days with a sounding. Stations come from the data, never a hard-coded list.
- Render: regl instanced lines, about 800 stations by 100 levels; a nightly job precomputes compact JSON tracks (around 2 MB per cycle).
- Packaging: on macOS the open-source WebViewScreenSaver loads the static page; elsewhere, a browser tab.
- Hard part: latency and holes. IGRA's daily refresh means the latest complete cycle may be a day or two old, some levels lack wind, and station IDs differ across sources.

## v1 scope
- Breath mode only, from IGRA year-to-date files
- Flat map, threads, bursts, held-breath rings
- One static HTML page plus the nightly fetch script

## Out of scope (for now)
Live SondeHub streaming, a 3D globe, sound, replays from the decades-deep archive, mobile.

## Risks & unknowns
IGRA refresh cadence and file sizes; how many stations report winds; whether a 90-second loop reads as breathing or as noise; WebGL performance inside a screensaver host.

## Done means
Running the fetch script and opening the page animates the latest complete 12Z cycle with at least 600 stations; every thread tops out within 1 km of its sounding's last level; a fixture station silent for 30 days after a full prior year draws a ring; at least one reconstructed burst point lands within 25 km of SondeHub's recorded burst for the same flight; it holds 30 fps on an M1 as a screensaver.
