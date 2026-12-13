## Overview
A local-only mood journal (PWA) for quantified-self people and anyone who suspects some habits borrow from tomorrow. It borrows the colony-sim mood panel: a stack of active 'thoughts', each with a mood offset and a countdown, summing to how you feel now and tomorrow. Nobody presets the offsets; they're fitted to you.

## Problem
Daylio, Bearable and Exist report correlations ('happier on gym days') and lose the timing. Some things feel great now and charge interest: the 1 a.m. gaming run, the third drink. Others cost now and pay later: the hard run, the awkward call. Same-day correlation scores the first as good and the second as bad; both readings are wrong.

## How it works
- **Check-ins:** morning and evening, mood 1 to 9, ten seconds.
- **Events:** one-tap chips you define ('gaming past midnight', 'saw a friend', 'ran', 'drinks'). Each tap also asks 'mood right now?', the in-the-moment rating that makes a fast high visible.
- **Learned curves:** after about 5 weeks, each event type has a size and duration for its immediate effect and its after-effect.
- **Panel:** `+5 Dinner with Sam · 1d 6h left`, `−3 Short sleep · 9h left`, `−2 Gaming past 1am, the comedown · 1d 18h left`, summed against a dashed 'rough day' line from your own history.
- **Ledger:** first-12-hours effect vs net mood-days. **Loans:** positive early, negative net. **Investments:** negative early, positive net.
- **Unconfirmed effects** (interval spanning zero) stay grey.

## Technical approach
- **Model:** generalizes Banister's 1975 fitness-fatigue model from sports science (a slow fitness term and a fast fatigue term, classically about 42 and 7 days). Per event type h(Δ) = a·e^(−Δ/τ_fast) + b·e^(−Δ/τ_slow); mood(t) = μ + Σ_events h(t − t_e) + day-of-week + AR(1) noise.
- **Identifiability:** a few ratings a day can't pin free time constants, so it fixes τ ∈ {6 h, 1.5 d, 5 d}. Each event × τ pair is one feature, x(t) = Σ e^(−(t−t_e)/τ), fitted by Bayesian ridge with partial pooling across events: linear, milliseconds in TypeScript. Net mood-days = Σ c_j·τ_j; early effect = the kernel integrated over its first 12 h.
- **Storage:** IndexedDB, JSON export, no server.
- **Hard part:** reverse causation, since you drink because the day was already bad. Kernels act only after the event, the previous rating is a covariate, intervals are honest, and copy says 'for you, this tends to be followed by', never 'this causes'.

## v1 scope (humiliatingly small)
- PWA, two reminders, up to 8 custom chips
- First fit after 30 check-ins: 3-kernel ridge, no pooling
- Thought-stack panel + loans/investments list

## Out of scope (for now)
Garmin/Apple Health imports, a what-if planner ('drinks tonight?'), therapist sharing, any causal or clinical claim.

## Risks & unknowns
- Events seen fewer than 6 times can't separate fast from slow, so they stay hidden.
- Logging an event may itself shift the next rating.
- In a depressive stretch a forecast rough day can fulfil itself, so no clinical language and a one-tap forecast off switch.
- Bearable and Exist already show lagged correlations; the difference is per-event size plus duration, shown as a live stack.

## Done means
- On a synthetic 60-day log (gaming: +3 for about 6 h, then −2 with a 2-day half-life; running: −1 for a few hours, then +1.5 for about 4 days; noise SD 1.2), the fitter labels gaming a loan and running an investment, gets both net signs right, and its intervals cover the true durations.
- The panel renders the live stack with countdowns from real logged events.
