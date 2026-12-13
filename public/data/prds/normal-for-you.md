## Overview
A local-first web app for people with a few years of routine bloodwork who want to know whether a change matters. It judges each result against your own history and that test's published biological variation, not just the population range on the report.

## Problem
A reference interval describes 95% of healthy people, and for many tests people differ from each other far more than any one person drifts. Creatinine is the classic case: the EuBIVAS study put within-person variation (CVI) at about 4.4 to 4.7%, against roughly 14% between people, an index of individuality near 0.3, far below the ~0.6 where population ranges stop being useful for one person. So a real 19% rise from 0.78 to 0.93 mg/dL never gets flagged, while an "H" can be ordinary wobble. Labs use reference change values (RCVs) internally for delta checks; a search found no consumer app that shows them.

## How it works
1. Import an Apple Health export (`clinical-records/*.json`, FHIR Observations with LOINC codes) or type values in.
2. Map each result to its EFLM Biological Variation Database measurand for CVI, paired with an analytical CV (CVA): the lab's own if known, else EFLM's desirable specification.
3. For each consecutive pair, compute the asymmetric log-normal RCV: up = exp(1.96·√2·σ)−1, down = exp(−1.96·√2·σ)−1, where σ² = ln(1+CVI²)+ln(1+CVA²). Label it "real change" or "within noise."
4. With three or more stable draws, estimate your homeostatic set point and a personalized reference interval (Coskun et al., Clinical Chemistry 2021), drawn as a narrow band inside the wide population band.
5. Each flagged change gets one sentence to bring to a clinician: "Creatinine rose 19% since March 2024; my reference change value is about 15%. Worth a recheck?"

## Technical approach
- SvelteKit static app; parsing runs in a Web Worker and nothing leaves the browser.
- EFLM estimates compiled into `measurands.json`; a hand-built `loinc_map.csv` covers the 40 most common tests.
- UCUM unit harmonization (creatinine µmol/L ÷ 88.4 = mg/dL).
- Data model: `result(loinc, value, unit, taken_at, performer, ref_low, ref_high, fasting, unwell)`.
- When `performer` changes, a "between-lab bias not included" badge appears, since the RCV assumes one method.
- The hard part is honest pre-analytics: fasting, time of day, hydration, a cold or a hard workout can each move a result more than its CVI. Each draw gets two quick questions, and flagged draws stay out of the set point.

## v1 scope
- Apple Health import and manual entry
- 12 tests: creatinine (plus derived eGFR), ALT, AST, LDL-C, HDL-C, triglycerides, glucose, HbA1c, TSH, ferritin, hemoglobin
- One chart per test: population band, personal band, RCV markers
- No accounts, no server

## Out of scope (for now)
- MyChart SMART-on-FHIR login, OCR of PDF reports, pediatric and pregnancy ranges, medication effects, anything resembling a diagnosis

## Risks & unknowns
- Patient-facing interpretation can drift into FDA device territory; copy stays statistical and points to clinicians.
- CVI estimates come from healthy volunteers; people with chronic disease often vary more, so their RCVs run too tight.
- LOINC mapping is messy (several codes per test).
- "Within noise" can falsely reassure.

## Done means
- A real Apple Health export with 4+ years of labs charts at least 8 of the 12 tests with zero manual mapping.
- The RCV for a test creatinine pair matches a hand calculation within 0.1 percentage point.
- A synthetic series with an injected 25% step is flagged at the step and nowhere before.
