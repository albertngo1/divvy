> **Spotted in the news:** The Baltimore Banner's “‘Fix it now’: Council wants hearing after power outage stranded residents”, about a 72-hour blackout and broken elevator at Pleasant View Gardens, a HUD-backed complex where seniors couldn't get downstairs or reach their medication.

## Overview
An outage roll-call and needs registry for independent senior and disability housing: HUD Section 202 and Section 8 elderly properties, tax-credit senior buildings, and public-housing high-rises. Property managers, service coordinators, a city aging office or a resident association can run it.

## Problem
Baltimore's council wants a hearing after a 72-hour blackout at Pleasant View Gardens. HUD money helped build the complex, and The Michaels Organization runs it under a Section 8 contract. A broken elevator kept residents from getting downstairs, some couldn't get their medication, and food spoiled ([Baltimore Banner](https://www.thebanner.com/politics-power/local-government/pleasant-view-gardens-power-zeke-cohen-J7EFJGOINNBWRCEDHGDJTDBJBE/), [Fox45](https://foxbaltimore.com/news/local/baltimore-city-council-investigate-3-day-power-outage-pleasant-view-gardens)). It keeps happening: [Federal Hill](https://www.wmar2news.com/news/local-news/seniors-in-federal-hill-dealing-with-elevator-issue), and [Petersburg, Va.](https://www.wtvr.com/news/local-news/elora-gardens-petersburg-broken-elevator-seniors-stranded-july-19-2025) in July 2025.

Under the CMS emergency-preparedness rule, nursing homes must plan to track residents and keep the power on. Independent senior apartments house many residents just as frail, with no such duty. When the power fails, one or two staff knock on doors floor by floor. They don't know who uses an oxygen concentrator with a few hours of battery, who can't do stairs, or whose insulin is warming in a dead fridge. Firefighters do welfare checks blind. HHS emPOWER counts Medicare patients on electricity-dependent equipment by ZIP code, not by apartment. The cost: ER visits, hospital admissions, sometimes deaths, plus hearings and lawsuits for owners.

## How it works
1. Enroll: a 10-minute voluntary interview per resident (unit, floor, stairs yes/no, powered devices and battery hours, refrigerated meds, dialysis days, phone type, language, emergency contact). Opt out anytime.
2. Trigger: staff tap 'outage' or 'elevator down'. Or an old Android phone plugged into a hallway outlet fires the alert when the power drops.
3. Roll-call: automated calls to every unit, landline-friendly, spoken slowly, in each resident's language: press 1 if OK, 2 if you need help, 3 for medical. Cell users get texts. Two missed calls put a unit on the door-knock list.
4. Triage board: a floor-by-floor list ranked by risk (oxygen running out, then can't do stairs above floor 2, then refrigerated meds, then no answer), printable for firefighters, with a read-only link for 911.
5. A repeat roll-call every 6 hours, a timestamped log of every call and action, and an after-action report.

## Technical approach
Django + Postgres with field-level encryption (libsodium), Twilio Voice/SMS, pre-generated PDFs for when the building Wi-Fi is down, and a tiny Android app as the power sensor. The hard part isn't code:
- Keeping the list current: automated re-check calls every quarter.
- Keeping it legal: the Fair Housing Act limits what landlords may ask about disability, so enrollment stays voluntary and outside leasing files.
- Making a 2 a.m. trigger happen with no staff on site: resident floor captains can trigger too.

## v1 scope
- One ~100-unit building, roster from a spreadsheet
- One-button Twilio roll-call
- Floor-sorted printable list
- One scheduled drill; no sensor, no 911 link

## Out of scope (for now)
Generators, elevator maintenance contracts, loaner batteries, 911 dispatch integration, utility medical-baseline programs.

## Risks & unknowns
Some owners won't want a log proving what they knew and when. So start with nonprofit owners, service-coordinator programs, and city aging or emergency offices. Pricing: ~$1/unit/month from owners, or a city/county emergency grant. Seniors' call blockers may silence the roll-call, so whitelist the number at enrollment. Enrollment may stall below useful levels.

## Done means
In a scheduled drill at one building:
- ≥90% of units are accounted for (answered or door-knocked) within 45 minutes of the trigger.
- Every enrolled power-dependent resident is on the printed list within 10 minutes.
- ≥60% of households are enrolled.
