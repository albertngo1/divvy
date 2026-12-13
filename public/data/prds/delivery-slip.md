> **Spotted in the news:** Cleveland.com's “Independence council OKs $2.5M fire truck amid ongoing supply delays”, one of dozens of 2026 council votes on fire trucks that now cost roughly double their 2020 price and arrive three to five years after the order.

## Overview
A searchable price-and-wait-time database of fire-truck purchases, built from public council minutes, for fire chiefs, finance directors, councils and purchasing cooperatives. Every record links to the page of minutes it came from.

## Problem
Independence, Ohio just approved a $2.5M truck 'amid ongoing supply delays.' Engines that cost about $589K in 2020 now top $1M (IAFF figures via [States Newsroom](https://www.newsfromthestates.com/article/dozens-cities-and-counties-sue-fire-truck-makers-over-soaring-costs-delivery-delays)). Waits have stretched from about 12 months to 36-48 months ([Live 5](https://www.live5news.com/2026/09/22/fire-truck-costs-wait-times-surge-lowcountry-departments/)). A June 2026 [California Assembly hearing](https://www.counties.org/news-and-media-article/hearing-highlights-fire-apparatus-cost-and-delivery-crisis/) heard that 4-5 years is now common. Dozens of cities and counties are suing REV Group, Oshkosh (Pierce), Rosenbauer and their trade association for allegedly coordinating to limit output; the makers deny it. Three builders hold an estimated 70-80% of the market.

Yet each of nearly 30,000 departments negotiates alone. A chief can't easily find out:
- what comparable departments paid last year
- which builder's 'three years' turned into five
- whether a pumper on a commercial chassis would arrive two years sooner than a custom-cab one

Councils approve price escalators and 100% prepayments years ahead with nothing to compare against. Meanwhile, backup trucks age past the NFPA 1910 retirement guidance.

## How it works
1. Crawl agendas and minutes from the big meeting-portal vendors (Legistar, CivicPlus AgendaCenter, BoardDocs, Granicus, PrimeGov).
2. Flag fire-truck purchases and extract: department, type, builder, dealer, chassis (custom or commercial), price, prepayment terms, price-escalator clause, promised delivery, and the cooperative contract used (Sourcewell, HGACBuy).
3. Match each order to proof of delivery: later minutes accepting the truck, 'placed in service' posts, local news. Chiefs can submit or correct records.
4. Show price by type and region, promised vs. actual wait by builder and dealer, the custom vs. commercial gap, and prepayment discounts actually granted. Send an alert when a ready-built (stock) truck comes up for sale.

## Technical approach
Python with Playwright crawlers and pdfplumber + OCR. An LLM extraction pass fills a fixed schema in which every field cites its source sentence. Postgres. Department names are matched against the USFA National Fire Department Registry, plus a builder/dealer alias table (E-One, KME and Ferrara are all REV). The hard part has two pieces:
- Matching an order to its delivery 3-5 years later across different documents.
- Comparing like with like: 'pumper' spans roughly $700K-$1.5M depending on cab, pump and body.

## v1 scope
- Ohio only, 2019-2026, two portal types
- ~250 hand-checked orders
- A static table and three charts: price per type over time, promised vs. actual months by builder, custom vs. commercial
- Delivery matching by hand from follow-up minutes

## Out of scope (for now)
National coverage, ambulances and wildland trucks, price forecasting, expert-witness work.

## Risks & unknowns
Who pays is the weak spot: departments are broke. Likely buyers:
- state fire chiefs' associations, as a member benefit
- purchasing cooperatives
- city attorneys and plaintiffs' law firms in the antitrust suits, who need exactly this purchase history

Minutes often omit delivery dates, bigger towns are over-represented, and builders may dispute the delay figures.

## Done means
For Ohio 2019-2026:
- ≥250 orders, with ≥95% of fields correct in a 50-record hand check
- ≥40% matched to the date the truck went into service
- a chief can answer 'what did comparable pumpers cost here in the last 18 months, and how late did they arrive?' in under a minute
