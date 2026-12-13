> **Spotted in the news:** 'Nano Banana 3 Is Eerily Good at Editing Photos: 10 Tricks to Try in Gemini' (PCMag) lands days after the BBC reported a Welsh ceramics studio receiving AI-looking broken-mug refund photos from a buyer who went silent once asked for more evidence.

## Overview
Same Mug collects damage-claim evidence for small sellers on Shopify, WooCommerce or their own sites. Instead of accepting uploads, the seller replies with a link that only opens the buyer's live camera, and two minutes later has a tamper-evident evidence card.

## Problem
Consumer editors add a crack, stain or dent to a real photo in seconds; PCMag's Nano Banana 3 piece is literally a how-to. In late November the BBC reported that Naetive Studio, a ceramics shop in Wales, got broken-mug photos its founder believed were AI-made. The damage didn't match how her pieces break, and the buyer went quiet when asked for more evidence. WIRED described one operation that filed more than $1M in refund requests with AI-altered photos. Forter and Ravelin sell to big brands; a two-person shop shipping $35 mugs refunds blind, because a return costs more than the item and reverse-image search can't catch a brand-new photo.

The cheapest working defense is the one Naetive stumbled on: ask for more evidence. Same Mug makes that ask routine, polite and expensive to fake.

## How it works
1. The seller pastes a claim link into a reply, or the Shopify app sends it when a return is opened as 'damaged'.
2. On a phone the link opens only the live camera (getUserMedia): no gallery picker, desktops refused.
3. The page shows a one-time 4-digit code to write on paper beside the damage; the buyer records a slow 6-second circle plus two stills, uploaded in chunks with server timestamps.
4. DeviceMotion is recorded: real parallax must agree with the gyroscope, while a phone filming a screen shows flat motion, moiré and refresh banding.
5. The seller gets a card (frames, code, motion check, listing-photo match, any C2PA or edit metadata) and decides; Same Mug never auto-refunds.

## Technical approach
- A Next.js PWA plus a small Go upload service. Chunks go to S3, with SHA-256 hashes chained per claim.
- Checks: optical flow against gyroscope (OpenCV), screen-recapture detection (FFT for moiré, banding across frames), and CLIP similarity to product photos; in v1 the seller reads the code, handwriting OCR later.
- The hard part: an edit to one still doesn't carry into handheld video with consistent parallax, but real-time video generation keeps improving. Same Mug raises the cost of faking without claiming proof. Cheap phones and accessibility need a fallback, like a seller video call.

## v1 scope (humiliatingly small)
- A link generator and capture page, with the seller checking the code by eye.
- An emailed PDF card: frames, timestamps, gyro-flow agreement score.
- Five sellers recruited through FSB Wales and small-business forums.

## Out of scope (for now)
- Marketplaces whose messaging rules restrict off-platform links (Amazon, for one), delivery-app refunds, insurance claims, automated refund decisions.

## Risks & unknowns
- Friction: some honest buyers will give up, so sellers set a threshold (say, orders over $25).
- Who pays: $9 a month for 30 claims, but will tiny shops pay before their second fake? Return apps (Loop, AfterShip) or Truepic could ship this as a feature.
- Legal: UK and EU consumer law protects buyers regardless, so evidence informs decisions and never blocks statutory claims.

## Done means
Five sellers route every damage claim over $25 through Same Mug for 30 days; on a 20-clip test set, screen recaptures of edited photos are flagged at least 90% of the time while at least 90% of genuine clips pass; at least one seller reports a claim withdrawn or corrected after sending the link.
