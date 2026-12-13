## Overview
A single-player browser puzzle game for Zachtronics and Numberphile fans. You are a counterfeiter of primes. Each contract names an inspector, a primality test with exact, historically real parameters, and pays you to hand it a composite number it certifies as prime. Number theorists call a base that vouches for a composite a *strong liar*; your job is recruiting them.

## Problem
Primality testing guards every RSA key and Diffie-Hellman parameter check, yet almost nobody has a feel for why Miller-Rabin works or how it fails. In 2018, "Prime and Prejudice" (Albrecht, Massimo, Paterson, Somorovsky, ACM CCS) built composites that passed OpenSSL's default test 1 time in 16 and GMP's test every time at its recommended minimum rounds. Textbooks hand you the theorem; nothing lets you hold the lockpick.

## How it works
- Pick prime factors from a drawer; their product n is your forgery, and n−1 = 2^s·d is the master shaft.
- For every factor p and inspector base a, a gear appears with ord_p(a) teeth, colored by the power of 2 in that order.
- Fermat inspectors pass iff every gear's teeth divide n−1. Miller-Rabin inspectors pass iff every gear's odd part divides d and all gears for a base share one color. That is the exact criterion for squarefree n, so the toy never lies.
- Contracts escalate: 341 = 11·31 for Fermat base 2; a Carmichael number whose factors dodge bases 2–11 (29341 = 13·37·61); 2047 for strong base 2; 1,373,653 for bases 2 and 3; then bases 2 through 37, which forces n above 3.18·10^23 and Arnault's trick: choose primes where every base is a quadratic non-residue so all gears turn one color, then CRT-solve the meshing.
- Randomized inspectors turn push-your-luck: you can only raise your liar fraction toward the Monier–Rabin ceiling of 1/4, and each caught submission adds heat.
- Endgame doors: the PSW challenge (n ≡ ±2 mod 5 must mesh two shafts at once, n−1 for base 2 and n+1 for the Fibonacci rank, for a $620 prize nobody has claimed), and Miller's test over every base below 2(ln n)^2, where by Bach's 1990 theorem a forgery would disprove the extended Riemann hypothesis.

## Technical approach
TypeScript and Canvas on native BigInt, with a GMP-WASM build for 1024-bit contracts. Orders need p−1 factored, so the drawer issues only primes built Maurer-style with known p−1 factorizations, and ord_p(a) falls out by stripping factors of p−1. Inspectors are faithful reimplementations: fixed-base MR, fixed-seed "random" bases, round counts tuned for random inputs, strong Lucas, Baillie–PSW. The game audits its own drawer with BPSW. The hard part is level design: each contract ships a precomputed reference forgery plus a solver proving it reachable with the drawer's tools.

## v1 scope
- 8 contracts, Fermat base 2 through strong bases 2, 3, 5, 7
- Gear view, factor drawer up to 12 digits, replay of each failing MR chain
- No art beyond gears, one save slot

## Out of scope (for now)
Lucas and BPSW inspectors, 1024-bit contracts, both doors, story, mobile.

## Risks & unknowns
The audience may be tiny, and gears may still feel like homework. Prime-power factors break the clean criterion, so v1 bans them. Sources disagree on the exact terms of the $620 prize; confirm before quoting it in-game.

## Done means
A tester with no number theory clears contracts 1–8; every accepted forgery is verified composite and passes a reference MR for the inspector's bases; a property test shows the gear predicate matches real MR output on 100,000 random squarefree n.
