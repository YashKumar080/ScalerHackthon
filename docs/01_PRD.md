# PriceBoli — Product Requirements Document (PRD)

**Version:** 1.0 (Hackathon build) | **Owner:** Product | **Status:** Ready for build
**One-liner:** A voice-first price assistant that confirms the seller's price out loud before locking it into your basket.

---

## 1. Problem

Everyday purchases in India (vegetable carts, kirana stores, fruit sellers, mandis, street vendors, local markets) are mostly **verbal-price, no-label** transactions. Price is spoken, not displayed.

Pain points:

- **Memory drift:** "Forty" becomes "fifty" by the time you reach the counter. Shoppers cannot track 8+ spoken prices.
- **Number mishearing:** Indian-language numbers are famously confusable: _pandrah_ (15) vs _pachaas_ (50), _satrah_ (17) vs _sattar_ (70), Kannada _ippattu_ (20) vs _eppattu_ (70). In a noisy market, one syllable costs money.
- **Per-unit vs total confusion:** "Forty" per kilo or forty for what I'm holding?
- **Language gap:** Migrants and travellers (e.g., Hindi speakers in Kannada-speaking markets) cannot confirm numbers confidently.
- **Awkward confrontation:** Even when a shopper remembers, there is no polite, neutral way to say "you told me forty."
- **Accessibility:** Visually impaired and low-literacy shoppers depend on trust and memory with no tool support.
- **Existing tools miss the moment:** Shopping-list apps, expense trackers, and voice assistants record _intent or after-the-fact spend_. None, to our knowledge, **verifies the quoted price with the seller at the point of sale**. (Validate this claim in a quick competitor scan before pitching.)

## 2. Insight

The unit of trust in a spoken-price market is **mutual acknowledgement**. If the seller hears the price repeated back and says "yes", the price is socially locked. PriceBoli digitises that acknowledgement.

## 3. Product vision

> Every spoken price in every Indian market becomes a confirmed, remembered, fair-checked fact in under 6 seconds, without the shopper typing a thing.

**Positioning:** a trusted friend who stands next to you at the stall, repeats the price out loud, and remembers it for you.

## 4. Personas

| #              | Persona                                                  | Context                                            | Core need                                                   |
| -------------- | -------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------- |
| P1             | **Savita, 52, homemaker, Bengaluru** (Hindi/Kannada mix) | Weekly vegetable market, 10-15 items, tight budget | Don't get overcharged, track basket total                   |
| P2             | **Rohit, 27, Hindi-speaking IT migrant** in Bengaluru    | Cannot speak Kannada; sellers quote in Kannada     | Understand and confirm numbers confidently                  |
| P3             | **Mr. Iyer, 71, low vision**                             | Relies on sellers' honesty; cannot read labels     | Eyes-free capture and readback                              |
| P4             | **Asha, 34, working mom, budget-conscious**              | Quick evening shopping, UPI payer                  | Budget cap, shared list with spouse, quick locks            |
| P5 (secondary) | **Ramu, 45, vegetable seller**                           | Fears being recorded or accused                    | Respectful, transparent, optional "price-locked shop" badge |

## 5. Goals and non-goals

**Goals (MVP):**

1. Capture a spoken price and produce a structured line item in ≤ 6 s (p50).
2. Never lock a price without read-back confirmation.
3. Parse Hindi, Kannada, English and Hinglish numbers and units with ≥ 97% accuracy on the test corpus.
4. Compute totals and per-unit prices correctly.
5. Catch billing discrepancies (Bill Guard).
6. Work offline for the full Lock Loop (except translation/crowd features).

**Non-goals:** Payments processing, delivery, e-commerce, legally binding contracts, seller inventory management, always-on background listening.

## 6. Product principles

1. **No Silent Locks.** Confirmation first, lock second.
2. **Say it back.** The phone speaks; it never just trusts its own hearing.
3. **Polite by design.** Every dispute artifact is respectful, in the seller's language.
4. **Eyes-optional.** Every core action works with voice and haptics only.
5. **Privacy by default.** No raw audio retained unless the user opts in; the seller can _hear_ when the phone is listening.
6. **Market-proof.** Noise, one hand free, sunlight glare, interrupted by a crowd.
7. **Honest claims.** A lock is evidence and memory, not a contract.

## 7. Core flow: the Lock Loop

```
CAPTURE  ->  UNDERSTAND  ->  VERIFY (read-back)  ->  LOCK  ->  BASKET  ->  BILL GUARD  ->  PAY
(hold mic)   (ASR+parser)    (TTS + seller yes)     (seal)     (running     (compare       (UPI with
                                                                total)      billed vs      locked
                                                                            locked)        total)
```

1. **Capture:** Shopper holds the big mic, says or captures the seller's quote: "tamatar ek kilo chalis rupaye".
2. **Understand:** ASR gives transcript. Deterministic parser extracts `{item, qty, unit, price, basis}`. Ambiguities become a single clarifying question.
3. **Verify:** The app speaks in the **seller's language**: "Tamatar, ek kilo, chalis rupaye. Sahi hai?" The seller says "haan/sahi/houdu" or taps the big green button on the **Seller Flip Screen**.
4. **Lock:** A gold **Lock Seal** stamps onto the line item. Haptic + short "tak" sound. Entry is appended to an immutable local ledger.
5. **Basket:** Running total, per-unit math, budget ring.
6. **Bill Guard:** At checkout, enter or say billed amounts. Mismatches highlight with the locked evidence.
7. **Pay:** Optional UPI deep link pre-filled with the verified total.

## 8. Feature list

Priority: **P0** = must ship in hackathon MVP, **P1** = should ship (wow), **P2** = stretch.

### P0: Core trust loop

| ID   | Feature                      | Description                                                                                                                                                                                    | Acceptance criteria                                                                         |
| ---- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| F-01 | Hold-to-speak capture        | Large mic, hold or tap-toggle, live waveform, noise meter, VAD auto-stop after 1.2 s silence, 10 s max                                                                                         | Works with touch, keyboard Space, and headset button; shows "too noisy" tip when SNR is low |
| F-02 | Multilingual ASR             | hi-IN, kn-IN, en-IN + Hinglish; language auto-hint from settings; pluggable adapters (Web Speech API, server ASR, Demo)                                                                        | Adapter swap needs no UI change; fallback chain visible in dev panel                        |
| F-03 | Indic Number and Unit Parser | Deterministic grammar for numerals (Hindi 1-100, Kannada 1-100, English, colloquial "one twenty", "dedh sau", "sawa", "paune") and units (kg, g, paav, litre, dozen, piece, bunch/gaddi, each) | Passes ≥ 97% of `05_TEST_CORPUS_AND_QA.md`                                                  |
| F-04 | Price Basis Guard            | Detect per-unit vs total-for-quantity; derive unit price; ask only if truly ambiguous                                                                                                          | Read-back always states both: "₹40 total for 1 kg (₹40/kg)"                                 |
| F-05 | Confusable Pair Guard        | If a parsed number belongs to a known confusable pair, read back with digits and the contrasting word                                                                                          | Never auto-confirms; shows "Not 15, it is 50" chip                                          |
| F-06 | Read-Back Verification       | TTS speaks the line item in the seller's language at configurable speed; listens 8 s for yes/no                                                                                                | Yes/no lexicon for hi/kn/en; timeout shows tap buttons; no lock without confirm             |
| F-07 | Seller Flip Screen           | One-tap rotate-to-seller: giant price in seller's script, ✔ SAHI / ✖ GALAT buttons, high contrast                                                                                              | Readable at arm's length in sunlight; confirm sets verification level `SELLER_TAPPED`       |
| F-08 | Price Lock                   | Append-only ledger entry with id, timestamp, transcript, parsed fields, verification level, SHA-256 of audio (if consented)                                                                    | Edits create a new version with reason; originals never deleted                             |
| F-09 | Basket with live math        | Line items, qty × unit price, per-item totals, grand total, undo/delete (versioned)                                                                                                            | Totals correct to the paisa; supports quantity corrections by voice                         |
| F-10 | Offline-first PWA            | Installable, service worker, IndexedDB                                                                                                                                                         | Full Lock Loop works in airplane mode (Web Speech may degrade; typed fallback available)    |
| F-11 | Demo Mode                    | Scripted scenarios replay recorded transcripts through the real parser and UI                                                                                                                  | `?demo=1` runs 5 scenarios without microphone                                               |
| F-12 | Privacy defaults             | No raw audio stored; listening indicator; consent sheet; "Delete everything"                                                                                                                   | Verified by inspecting IndexedDB: no audio blobs by default                                 |

### P1: Wow features

| ID   | Feature                         | Description                                                                                                                                                             |
| ---- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F-13 | **Fair Price Meter**            | Gauge comparing the locked unit price with local reference band (seeded + crowd data): Great / Fair / High / Very High, with ₹ difference                               |
| F-14 | **Bill Guard**                  | At checkout, enter/say billed amounts per line or total; diff highlighting; "₹15 more than locked"                                                                      |
| F-15 | **Polite Dispute Card**         | Auto-generated, respectful card in the seller's language: "You told me ₹40/kg at 10:42. Could we check?" Shareable as image                                             |
| F-16 | UPI handoff                     | Generates `upi://pay` deep link with the verified total (user enters payee)                                                                                             |
| F-17 | Budget cap                      | Set ₹ budget; ring fills; voice warning "₹80 left"                                                                                                                      |
| F-18 | **Boli List**                   | Pre-market voice list ("tamatar, pyaaz, dhaniya"); locks attach to list items; ticks off automatically                                                                  |
| F-19 | Shop profiles and price history | Per-shop history; "Shop Steady" consistency score; sparkline of an item's price over visits                                                                             |
| F-20 | Lock Receipt share              | Branded image/PDF of the day's locks, WhatsApp-ready                                                                                                                    |
| F-21 | **Translate mode**              | Shopper language ≠ seller language: shopper speaks Hindi, read-back is spoken and displayed in Kannada (and vice versa)                                                 |
| F-22 | **Bargain Coach**               | Tracks multi-quote negotiations ("chalis" → "tees mein de do" → "chalo tees"); only the final confirmed quote locks; coach suggests a counter based on Fair Price Meter |

### P2: Stretch

| ID   | Feature                                                                         |
| ---- | ------------------------------------------------------------------------------- |
| F-23 | MRP Scan (OCR) for packaged goods: compare locked/billed price with printed MRP |
| F-24 | Eyes-Free Mode: full voice navigation, haptic patterns, screen-reader-first     |
| F-25 | Family shared basket (real-time)                                                |
| F-26 | Mandi Pulse: anonymous, k-anonymous crowd price map by locality and day         |
| F-27 | Weekly Savings Insights ("You avoided ₹140 of mismatches")                      |
| F-28 | Festival/seasonal spike alerts                                                  |
| F-29 | Kata Check: enter weighed grams; price recalculates and flags short weight      |
| F-30 | "Price-Locked Shop" seller badge/QR: sellers opt in, building two-sided trust   |

## 9. Verification levels (shown as badges)

| Level                   | Meaning                                                                                                | Badge                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| L0 `HEARD`              | Shopper-only capture, unconfirmed                                                                      | Grey dashed seal (cannot be locked)    |
| L1 `READBACK_CONFIRMED` | Seller said yes by voice after read-back                                                               | Green seal                             |
| L2 `SELLER_TAPPED`      | Seller tapped confirm on Flip Screen                                                                   | Green seal + gold ring                 |
| L3 `MRP_MATCHED`        | Barcode/MRP scan matches                                                                               | Green seal + gold ring + barcode glyph |
| L-X `SHOPPER_OVERRIDE`  | Shopper locks manually (seller declined/absent), explicit warning, excluded from Fair Price crowd data | Amber seal                             |

## 10. Edge cases and rules

- **Seller says no/ corrects the price:** Parser re-enters with the correction; prior pending item superseded; both logged.
- **Interrupted:** Pending locks survive app backgrounding for 5 minutes.
- **Noisy / low confidence (< 0.6):** Ask to repeat; offer typed number pad with big keys.
- **Mixed numerals:** Digits spoken ("forty rupees", "4 0") handled.
- **Weights:** "aadha kilo" (0.5), "sawa kilo" (1.25), "dedh kilo" (1.5), "dhai kilo" (2.5), "paav" (250 g), "paune do kilo" (1.75).
- **Piece/bunch goods:** coriander bunch, lemon each, coconut each, banana dozen.
- **Loose vs packaged:** Packaged goods have a legally printed MRP; loose produce does not. App tags item type and, in P2, checks MRP. (Verify the specific Legal Metrology rules with a professional before claiming legal facts in the app.)
- **Seller refuses confirmation:** User can lock as `SHOPPER_OVERRIDE` with warning; never counts toward crowd data.
- **Duplicate item:** Offer "add to existing / new line".
- **Currency:** INR only. Paise handled (₹12.50 "saade barah").
- **Accessibility:** All states announce via ARIA live regions; haptic patterns: 1 short = heard, 2 short = readback, 1 long = locked, 3 short = mismatch.

## 11. Privacy, legal and ethics

- **Consent:** Microphone permission with plain-language promise: "PriceBoli listens only while you hold the button. Audio is not saved."
- **Transparency to seller:** The phone speaks the readback aloud and displays a visible "Listening" state so the seller is never covertly recorded. Never record ambient audio.
- **Data minimisation:** Store transcript + parsed fields + hash. Raw audio only with explicit opt-in, local-only, with auto-delete (24 h default).
- **DPDP alignment:** Purpose limitation, consent, deletion on request, no selling data. (Have counsel review compliance with India's Digital Personal Data Protection Act, 2023 and recording-related norms before public launch.)
- **No defamation / public shaming:** Dispute cards are private artifacts. No public seller ratings in MVP. Crowd data is anonymised aggregate by locality and item, not by named seller.
- **Honest claims:** UI copy must never say "legally binding" or "proof in court". Use "your record" and "what you were told".

## 12. Success metrics

| Metric                                                     | Target                        |
| ---------------------------------------------------------- | ----------------------------- |
| Time to lock (hold mic → seal), p50                        | ≤ 6 s                         |
| Parse accuracy on corpus (price + qty + unit all correct)  | ≥ 97%                         |
| Locks that required correction                             | ≤ 12%                         |
| Readback confirmation rate (confirm within 8 s)            | ≥ 85%                         |
| Bill mismatches caught / mismatches seeded in test         | ≥ 95%                         |
| Task success for first-time user (usability test, 5 users) | ≥ 80% lock first item unaided |
| Lighthouse PWA / Accessibility                             | ≥ 90 / ≥ 95                   |
| Cold start to interactive on mid-range Android over 4G     | ≤ 2.5 s                       |

## 13. Roadmap

- **Hackathon (now):** All P0, as many P1 as possible (priority: F-13, F-14, F-15, F-21, F-22).
- **v1.1:** F-16 to F-20, Tamil/Telugu/Marathi/Bengali.
- **v2:** F-23 to F-30, seller-side badge pilot with 5-10 sellers.

## 14. Risks and mitigations

| Risk                               | Mitigation                                                                              |
| ---------------------------------- | --------------------------------------------------------------------------------------- |
| ASR misrecognises numbers in noise | Deterministic parser + mandatory readback + Confusable Pair Guard + number pad fallback |
| Sellers feel recorded/accused      | Spoken readback, no audio storage, polite copy, optional seller badge                   |
| Web Speech API unavailable offline | Adapter chain; typed/number-pad fallback; Demo Mode                                     |
| Legal overclaim                    | Copy guidelines; "your record", not "proof"                                             |
| Crowd data poisoning               | Only L1/L2/L3 locks count; k-anonymity ≥ 5; outlier trimming                            |
| Demo failure                       | Demo Mode scripted scenarios                                                            |

## 15. Open questions

1. Which ASR provider is available/free for the hackathon (browser Web Speech vs a hosted Indic ASR service)?
2. Is the seller-side badge in scope for the pitch, or only a "future" slide?
3. Should crowd pricing launch city-wide or per-locality?
