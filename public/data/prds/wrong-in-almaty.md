## Overview
A CLI for platform and backend engineers. Point it at a container image or directory: it finds every embedded copy of the IANA time zone database, identifies each copy's version even without a version string, and lists the real places those copies disagree about, now and over the next year.

## Problem
Time zone rules change several times a year, often on short notice. Kazakhstan announced on 19 January 2024 that it would unify on UTC+5 on 1 March; tzdata 2024a shipped on 1 February. But an image doesn't hold one tzdata. It has the OS package, the JVM's tzdb.dat, Node's ICU, the zoneinfo inside a pinned pytz, dateutil's tarball, Go's zoneinfo.zip, maybe a MySQL time_zone table loaded once in 2019. Each updates on its own schedule, so a Java service and its Node sidecar can disagree by an hour about Almaty. Even a current Mac disagrees with itself: /usr/share/zoneinfo says 2026f, `node -p process.versions.tz` says 2026e. No tool answers: which copies are in this image, and where are they wrong?

## How it works
- `wia scan registry/api:latest` prints every copy: path, consumer (system, JVM, Node, pytz, Go and more), and version, exact or a fingerprinted range.
- A disagreement list follows: for each pair of copies, and each copy against the latest release, the zones and date ranges where offsets differ, sorted by people affected. Example: the JVM copy (2023c) still puts Asia/Almaty, which covers Astana too, at UTC+6 after 2024-03-01.
- `--html` draws a world map shaded by disagreement, with a timeline scrubber.
- `--fail-on stale-days=90` makes it a CI gate.

## Technical approach
- Image access: `crane export` or `docker save`, layers walked in order, whiteouts honored.
- Detectors by signature: TZif magic; the version line atop tzdata.zi; Java tzdb.dat (byte 1, UTF string TZDB, version strings); ICU zoneinfo64.res TZVersion, located via the common-data table of contents in icudt*.dat or a node binary; pytz OLSON_VERSION; tzdata IANA_VERSION; Go zoneinfo.zip by zip headers naming zone paths.
- Fingerprints: compile every tzdb release since 2014 from data.iana.org/time-zones/releases/ and store each zone's decoded offset steps for 1970-2037. Hash meaning, not bytes: zic options (fat or slim, rearguard or vanguard, backzone) change the file without changing the time. An unversioned copy maps to the releases consistent with it, e.g. 2022b-2022f.
- Diff: compare per-zone step functions over a two-year window centered on today, collapsed to intervals. Population weights: GeoNames cities15000, which lists each city's zone.
- Single static Go binary, release database embedded (about 2 MB).
- The hard part: parsing non-TZif formats robustly, and honest ranges when copies can't be told apart.

## v1 scope (humiliatingly small)
- Directory scan only (run `docker export` first)
- Detectors: system zoneinfo, Java tzdb.dat, pytz, tzdata wheel, ICU in a node binary
- Fingerprints from 2020a onward
- Text table and disagreement list; no map

## Out of scope (for now)
- Live process inspection, MySQL and Postgres probes, Windows registry zones, auto-rebuilding images, hosted dashboard

## Risks & unknowns
- Rust's chrono-tz compiles rules into code; report unknown rather than guess.
- Copies trimmed to a few zones give wide version ranges.
- A once-a-year curiosity unless the CI gate sticks.

## Done means
- On a test image with Debian tzdata 2024a, an OpenJDK build from 2023 and Node 18.0.0, the scan lists all three with correct versions and flags Asia/Almaty in the two stale ones.
- Fingerprinting returns the right release, or a range containing it, for 20 random historical zoneinfo builds.
- A 1 GB image scans in under 30 seconds.
