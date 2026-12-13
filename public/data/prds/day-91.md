## Overview
A small SaaS that proves nightly that a licensed cannabis business's cameras still hold the footage the state requires, and warns weeks before they won't. Buyer: the dispensary or grow-site manager. Channel: the integrator who installed the cameras and already sells a monthly service contract. Wedge: California's 90-day rule; later casinos and pharmacies.

## Problem
California's cannabis rules (4 CCR §15044) require continuous recording kept for 90 days. A network video recorder is a ring buffer: when the disks fill, it silently overwrites the oldest footage. Retention is disk space over write rate, and write rate drifts: foliage, rain, night noise, a 4K camera swap, a firmware update resetting the codec, a dead drive. Nobody checks until an inspector asks for day 75.

Why now: Seagate has sold out its 2027 hard drive supply and keeps raising prices, so integrators under-provision and owners put off replacing dead drives. Installed with 90 days and has 90 days today are drifting apart.

## How it works
1. A tiny agent runs on the camera network (Docker on a $40 mini PC) with read-only credentials.
2. Nightly it logs, per camera: oldest frame, gaps in the last 24 hours, actual frame rate and resolution, recorder clock drift, disk health.
3. The dashboard shows retention against the legal floor, the forecast crossing date (Cam 7 drops below 90 days on Jan 19), and ranked fixes (halve Cam 7's night bitrate for +11 days, or add one 8 TB drive at today's price).
4. Snapshots join a hash-chained ledger; one click exports an inspector-ready PDF of continuous compliance.
5. Alerts go to manager and integrator by SMS and email.

## Technical approach
- Agent: one static Go binary speaking ONVIF Profile G Recording Search: GetRecordingSummary (DataFrom, DataUntil), GetRecordingInformation (EarliestRecording, LatestRecording), FindEvents on recording-history topics for gaps; Media2 encoder configs for frame rate and bitrate.
- Later fallbacks: Hikvision ISAPI, Dahua mediaFileFind.cgi, Frigate's recordings table. When a recorder won't report its earliest frame, binary-search the past with about ten any-footage-this-hour queries.
- Forecast: retention is roughly usable capacity over the trailing 14-day write rate; alert when the projection dips under the floor within 30 days.
- Rules table: state and license type to retention days and resolution floor, each row citing its regulation.
- Backend: Postgres plus a small web app; the ledger is a SHA-256 chain per site with each day's head timestamped by an RFC 3161 authority.
- Pricing: $79 per site per month; integrators buy wholesale and white-label.
- The hard part: recorders with partial or wrong ONVIF support, and earning trust to run on a security network.

## v1 scope (humiliatingly small)
- ONVIF Profile G only, California only
- A CLI printing per-camera retention and forecast date, plus a nightly email
- Hash-chained JSON ledger with PDF export
- Tested on one real Profile G recorder

## Out of scope (for now)
- Vendor APIs, multi-site integrator dashboard, other states, footage review, cloud storage, coverage audits

## Risks & unknowns
- Liability if it says compliant and the inspector disagrees; sell monitoring, not certification.
- Dispensaries buy through integrators; two or three partners decide whether this lives.
- Regulators may ignore a third-party ledger; the early warning still pays.

## Done means
- On a full recorder, the reported oldest frame matches manual playback within one hour.
- Shrinking the disk quota triggers a forecast alert before the oldest frame crosses 90 days.
- A 30-night PDF verifies against its hash chain.
- One real dispensary or integrator runs it for 30 days.
