## Overview
B2B SaaS for platform, IT and FinOps teams sitting on hundreds of VMs nobody admits to owning. It productizes sysadmin's oldest trick, turning a thing off to see who screams, adding a statistically justified wait, one-click undo, and a record of who screamed.

## Problem
- 1,140 instances, 38% with no owner tag, and nobody deletes anything because of the job that runs every December.
- Hardware costs are spiking (Wikimedia, Dec 2026), and agent fleets (Orca, OpenBot) spin up stacks no human remembers.
- Existing tools flag 'idle' and wait a fixed N days (Cloud Custodian's mark-for-op defaults to 4). None asks how long silence must last to mean anything, or who complained.

## How it works
1. **Connect:** read-only role over AWS Config, VPC Flow Logs, ALB and Route 53 Resolver logs.
2. **Silence report:** per resource: last touch, callers, longest gap, rhythm, and a verdict, e.g. 'Callers arrive every ~91 days, last Oct 1: keep dark until Jan 6. Your 60 days of logs can't rule out an annual job.'
3. **Park:** on approval, stop the instance (volumes kept), swap its security group to the sinkhole, point its DNS name at the scream page.
4. **Catch screams:** HTTP callers see 'Parked by IT on Dec 13. Restore it (about 60 s) and tell us it's yours.' Raw TCP callers (Postgres, Redis, SSH) hit a sinkhole listener that logs the source and resolves it to the calling instance, so even a cron job's scream gets a name.
5. **Restore = claim:** writes owner, team and review-date tags; the cycle repeats on that date.
6. **Delete:** only after a silent window, with a final snapshot and 90-day tombstone.

## Technical approach
- **Ingestion:** Athena rolls Flow Logs into daily counts per network interface; Config maps interfaces to resources. Postgres: `resources`, `access_days(resource_id, day, hits, src)`, `screams`, `claims`.
- **Window inference:** longest gap, log lookback H, autocorrelation periodicity, and a calendar test (do hits cluster around month, quarter or fiscal-year ends?). Window = max(1.5 × longest gap, next historically busy boundary + 7 days). If H < 400 days, annual rhythms are flagged unobservable. Owners see P(silence ≥ T | still alive) under a renewal model.
- **Actuators:** every action records its exact inverse (security groups, Elastic IP, ASG suspend, DNS record); restore replays the inverse log.
- **Sinkhole:** a small Go service behind an NLB: the page, plus TCP accept-and-log on common ports.
- **Hard part:** perfect reversibility (instance-store volumes, relaunching ASGs, IAM tangles), and no rhythm longer than the logs is visible.

## v1 scope (humiliatingly small)
- AWS, one account, EC2 only
- 90 days of Flow Logs into an HTML silence report
- Park = stop + sinkhole security group; restore button in Slack
- Claims written as tags; **never deletes**

## Out of scope (for now)
Auto-delete, other clouds and on-prem, S3/RDS/DNS, SaaS seats.

## Risks & unknowns
- One wrong delete kills the company; v1 only parks.
- Many accounts lack Flow Logs; onboarding becomes 'enable them, come back in a quarter'.
- Surprise outages breed resentment; a weekly 'parking Tuesday' digest is mandatory.
- Cloud Custodian is free; the moat is inferred windows plus scream attribution.

## Done means
Against a sandbox seeded with 20 instances (5 daily, 5 month-end only, 10 idle): every month-end instance gets a window crossing the next month-end; the 10 idle ones get parked; any parked one restores from Slack in under 90 s with owner tags written; a scripted `psql` to a parked box appears as a scream attributed to the caller's instance ID.
