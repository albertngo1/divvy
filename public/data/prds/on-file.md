> **Spotted in the news:** ABC7's story on squatters and mounting trash frustrating Tarzana neighbors ('Get them out!'), the latest LA empty-house story after North Hollywood, Valley Glen and Arleta, where officers wait on an absent owner's signature.

## Overview
On File keeps standing trespass authorizations signed and current for empty houses and lots in Los Angeles. A neighbor reports an address; On File finds the absentee owner, gets the police department's form signed (notarized where required), files it with the right station, and renews it before it lapses.

## Problem
Squatter houses are now a fixture of LA local news: Tarzana this week, North Hollywood's Varna Avenue lot in April, a burned-out Valley Glen house in May, and Arleta. Neighbors call, and officers say they need the owner. The owner lives in another city, is an LLC, or is a family that hasn't opened probate. Weeks of trash, fires and break-ins follow.

The fix exists on paper. LAPD's Trespass Arrest Authorization (LAMC 41.24) lets officers act without the owner present, for up to 12 months. Other cities run their own versions, most resting on Penal Code 602(o):
- San Diego's Letter of Agency ends when the property sells.
- Santa Monica requires notarization.
- SB 602 lengthened the old limits of 30 days for occupied property and six months for vacant.

Neighborhood councils such as Hollywood Hills West post the form and urge owners to file. But neighbors can't sign it, owners don't know it exists, and nobody reminds them on day 365.

## How it works
1. A neighbor or council office enters an address and a short report with photos and dates.
2. On File finds the owner of record and their mailing address from licensed parcel data. It traces LLCs through the Secretary of State and checks probate filings for deceased owners.
3. The owner gets a letter, plus a text where a number exists. It explains what neighbors see and includes that department's pre-filled form, with e-sign or a booked mobile notary.
4. It files the signed form with the covering station, tells the neighbors, and watches renewal dates and sales.

## Technical approach
- Form library per agency: fields, notary rule, filing channel, validity period.
- Data sources: Regrid or ATTOM for owners, CA bizfile for LLC agents, LA Superior Court case search for probate.
- Services: Lob for tracked mail, DocuSign for signatures.
- Data model: property (APN, owner, mailing address), report, contact_attempt, authorization (agency, signed, notarized, filed, station, expires), renewal.
- The hard part is the owner who never answers: estates with no executor, LLCs with only a registered agent, and mortgage servicers.
- Triage is the other hard part. A squatter waving a fake lease is a civil matter that an authorization doesn't solve, so On File must say so instead of promising removal.

## v1 scope
- LAPD's form only, five San Fernando Valley stations
- Owner lookup, letter, pre-filled form, e-sign, filing by the team
- Month-11 renewal reminders
- A status page per address, shown only with the owner's consent

## Out of scope (for now)
Evictions and lease disputes, board-ups, cleanups, cameras, other counties.

## Risks & unknowns
- Who pays: owners, at $99 to file and $49 a year to renew. Vacant-home insurers might bundle it, and council offices might sponsor flagged addresses.
- Neighbors feel the pain but won't pay much, so the bet is distribution through neighborhood councils.
- Contacting owners from parcel records must stay well clear of harassment.
- A filed form doesn't make a busy station show up faster.

## Done means
In a 90-day pilot with two neighborhood councils and 25 reported addresses, owners are reached for at least 60%, a valid authorization is filed for at least 40% within 21 days, and none lapse unrenewed.
