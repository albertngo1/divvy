## Overview
A forensic search engine over the photographs inside SEC filings, for short sellers, financial reporters, and retail investors sizing up a $6M Nasdaq IPO. It takes the method research-integrity sleuths use to catch reused Western blots and points it at prospectus photos.

## Problem
Micro-cap IPOs sell a story in pictures: the plant, the fleet, the busy warehouse. Pump-and-dump issuers recycle those pictures (a stock photo, another company's factory, a crowd of workers stamped in Photoshop), and nobody checks, because the photos sit as loose image files in EDGAR folders that no search tool indexes. The SEC formed a Cross-Border Task Force on September 5, 2025 to chase exactly these issuers and the underwriters and auditors who bring them to market.

## How it works
1. Crawl F-1 and S-1 registrations, their amendments, and 424B4 final prospectuses.
2. Keep photographs; drop logos, charts, and signatures.
3. Flag (a) near-duplicates across unrelated issuers, (b) one image re-captioned with a contradicting place or owner across filings, (c) copy-move cloning inside a single image.
4. Publish match cards: the two images side by side, both filings linked, captions, dates, and each deal's underwriter and auditor, plus a gatekeeper table ranking underwriters by how many of their deals share imagery with an unrelated issuer.

## Technical approach
- Discovery: quarterly `full-index/master.idx`, filtered by form type; each filing's `index.json` lists its .jpg, .gif and .png files. Obey SEC fair access: at most 10 requests per second and a declared generic User-Agent.
- Triage: drop images under 200 px and low-color palette GIFs; CLIP ViT-B/32 zero-shot ("photo of a factory, warehouse, office, products" versus "logo, chart, diagram, signature").
- Matching: 64-bit pHash of each image and its mirror in a BK-tree (Hamming ≤ 8) catches re-encodes and flips; CLIP embeddings in FAISS (cosine ≥ 0.93) catch crops and recolors; every candidate is verified by ORB keypoints plus a RANSAC homography with at least 25 inliers.
- Copy-move: SIFT self-matching with the g2NN ratio test, clustered, then a RANSAC affine fit (Amerini et al., 2011).
- Captions: each `<img>` gets its alt text plus the nearest text block; spaCy NER pulls places and company names to spot contradictions.
- Families: same-CIK and parent/subsidiary reuse is suppressed unless captions contradict.
- Stack: Python, SQLite (filings, images, hashes, matches), static HTML.
- Hard part: precision. Legitimately licensed stock photos, shared industrial-park aerials, and OEM product shots will swamp the raw matches; ranking must lift contradicting captions and cross-issuer facility claims to the top.

## v1 scope
- F-1 and 424B4 filings, 2021–2026
- pHash plus CLIP candidates, ORB verification; no copy-move, no captions
- One static page of match cards, newest first

## Out of scope (for now)
Reverse search against stock-photo libraries, post-IPO return backtests, 6-K press-release images, alerts on new filings, the gatekeeper table, any automated "fraud" label.

## Risks & unknowns
Defamation exposure: show matches for human review, never verdicts. Image volume is unknown until crawled (budget 50,000–200,000). Many suspect issuers have delisted, so outcomes are hard to confirm. A match proves sloppiness, not necessarily fraud.

## Done means
On a 50-filing fixture with 5 planted pairs (exact copy, 20% crop, horizontal flip, JPEG quality 60, recolor) the pipeline reports all 5 with at most 2 false positives; the full 2021–2026 F-1 crawl finishes in under 6 hours on a laptop and publishes a page where every cross-issuer match links to both filings.
