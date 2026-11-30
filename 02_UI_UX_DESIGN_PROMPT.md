# PriceBoli — UI/UX Design Prompt & Design System

> Use this file with a UI coder or design AI (v0, Lovable, Bolt, Figma AI, Cursor). Section 12 is a condensed one-shot prompt.

---

## 1. Design direction

**Concept: "Sabzi-mandi warmth meets fintech trust."**
The app must feel like a friendly stall-side companion, not a bank. Warm cream paper, marigold gold, leaf green. One unforgettable signature element: **the Lock Seal**, a gold coin-like stamp with a ₹ glyph that thumps onto a line item the moment the seller confirms. Everything in the UI exists to make that moment feel earned and trustworthy.

**Personality:** Warm, quick, respectful, a little playful. Never preachy, never legalistic.
**Mood words:** Market morning, brass weights, fresh produce, receipt paper, stamp ink.
**Anti-goals:** Generic purple-gradient SaaS look, tiny grey text, dense dashboards, English-only UI, jargon ("ledger", "hash") in user-facing copy.

## 2. Design tokens

### Colour (light default; define as CSS variables)

| Token             | Value     | Use                                          |
| ----------------- | --------- | -------------------------------------------- |
| `--paper`         | `#FFF8EC` | App background (warm cream)                  |
| `--paper-2`       | `#FBEFD9` | Cards, sheets                                |
| `--ink`           | `#1B1A17` | Primary text                                 |
| `--ink-soft`      | `#5B574E` | Secondary text (min contrast 4.5:1 on paper) |
| `--leaf`          | `#0B7A4B` | Verified / locked / primary action           |
| `--leaf-deep`     | `#075A37` | Pressed, text on gold                        |
| `--marigold`      | `#F5A623` | Lock Seal, highlights, mic ring              |
| `--marigold-soft` | `#FFE2A8` | Seal glow, chips                             |
| `--chili`         | `#D6402E` | Mismatch, galat, danger                      |
| `--turmeric`      | `#C98A00` | Warnings, override                           |
| `--sky`           | `#2E6FD8` | Info, translate mode                         |
| `--line`          | `#E6D9BF` | Dividers, dashed ticket edges                |

**Dark mode** (market at dusk): `--paper #14130F`, `--paper-2 #1D1B15`, `--ink #F6EFE0`, `--ink-soft #B9B1A0`, `--leaf #3DD68C`, `--marigold #FFB93F`, `--chili #FF6B57`, `--line #33302A`. Follow `prefers-color-scheme` + manual toggle.

**Seller Flip Screen** always uses ultra-high-contrast: ink on paper at 21:1 or paper on ink, never mid-greys.

### Typography

- **Display / headings:** _Baloo 2_ (supports Devanagari + Latin; use _Baloo Tamma 2_ for Kannada). Friendly, rounded, market-signage feel.
- **UI/body:** _Noto Sans_ + _Noto Sans Devanagari_ + _Noto Sans Kannada_ (+ Tamil/Telugu later). Always provide script-specific fallbacks; test every string in all 3 scripts.
- **Prices & numbers:** _Space Grotesk_ with `font-variant-numeric: tabular-nums`. Rupee sign "₹" in a slightly heavier weight, baseline-aligned.
- **Scale (mobile):** 12 / 14 / 16 (body) / 20 / 28 / 40 / 64 (Seller Flip price = up to 96). Line-height 1.4 body, 1.1 numerals.
- Minimum tap target **56 px** (market use with one hand, wet or dirty fingers). Minimum body text 16 px.

### Shape, depth, texture

- Radius: 20 px cards, 28 px sheets, full pill for chips and mic.
- Shadows: soft warm (`0 8px 24px rgba(120,80,0,.12)`), mic gets a coloured glow.
- **Receipt ticket motif:** Line items are drawn as paper ticket strips with a dashed perforation edge (`border-image` or SVG mask) and a small notch on both sides. Subtle paper-grain noise overlay at 3% opacity.
- Iconography: rounded, 2 px stroke (Lucide-style). Custom glyphs: Lock Seal, Boli mic, Flip-to-seller.

### Motion (Framer Motion / CSS; respect `prefers-reduced-motion`)

| Moment         | Motion                                                                                                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mic idle       | Slow "breathing" ring, 3.2 s ease-in-out                                                                                                                               |
| Listening      | Ring pulses with input level; waveform bars form a ₹ silhouette when voice detected                                                                                    |
| Price detected | Price number "types in" with tabular roll (odometer), 350 ms                                                                                                           |
| Readback       | Speaker icon with sound-wave ripple; subtitle words highlight in sync with TTS                                                                                         |
| **Lock Seal**  | Seal drops from 140% scale to 100% with squash (scaleY .9 → 1.04 → 1) over 420 ms, gold ring shockwave, 12 confetti-like marigold sparks, haptic (40 ms) + "tak" sound |
| Mismatch       | Row shakes 2 px × 3, chili underline draws left-to-right                                                                                                               |
| Flip to seller | 3D card rotate 180° (Y axis) 450 ms                                                                                                                                    |
| Sheet open     | Spring (stiffness 300, damping 30)                                                                                                                                     |

### Sound and haptics

- "Tak" (wood-on-brass seal) = lock. Soft double-tap tick = readback begins. Low double-buzz = mismatch. All sounds <300 ms, volume follows system, mutable.
- Haptic grammar: 1 short = heard, 2 short = readback, 1 long = locked, 3 short = mismatch.

## 3. Information architecture

Bottom nav (4 tabs, 64 px high, labels always visible):

1. **Bazaar** (home: capture + current basket)
2. **List** (Boli List before shopping)
3. **Bill** (Bill Guard / checkout)
4. **Diary** (history, shops, receipts)

Settings from avatar/gear on Bazaar top-right. Global language switcher chip top-left (हिं / ಕನ್ನ / EN) so the _app language_ and the _seller language_ are separately choosable (Translate Mode).

## 4. Screens (build all; ASCII wireframes are layout guides)

### S0: Onboarding (3 swipes, skippable)

1. "Say it. Hear it. Lock it." Looping 6 s animation: a hand holds the phone to a vegetable cart; seal stamps on.
2. Language pick: big cards for हिन्दी / ಕನ್ನಡ / English / தமிழ் / తెలుగు (greyed "soon" where unsupported). Two pickers: _I speak_ and _Seller usually speaks_ (default same).
3. Privacy promise + mic permission: "We listen only while you hold the button. We don't save your voice." with a visible toggle illustration. Button: "Allow microphone". If denied, show typed-price fallback and how to enable later.
4. **Practice lock:** guided fake stall ("Tamatar, ek kilo, chalis rupaye") so the user experiences the full Lock Loop in 15 s.

### S1: Bazaar (home)

```
┌──────────────────────────────┐
│ [हिं ▾]  PriceBoli     [⚙]   │
│ Budget ◔ ₹420 / ₹600         │  <- budget ring + total
│ ┌─ Ticket ──────────────────┐│
│ │ 🍅 Tamatar  1 kg   ₹40 ⬤ ││  <- ⬤ = Lock Seal
│ │ Fair ▮▮▮▯  ₹3 below avg   ││
│ ├───────────────────────────┤│
│ │ 🧅 Pyaaz  1.5 kg  ₹52.5 ⬤ ││
│ └───────────────────────────┘│
│  Total locked        ₹ 92.5  │
│                              │
│        ( ◉ HOLD & SAY )      │  <- 96 px mic, marigold glow
│   "Seller ka daam bolo"      │
│ [Bazaar][List][Bill][Diary]  │
└──────────────────────────────┘
```

- Empty state: illustrated empty basket + sample phrases in the user's language ("Try: tamatar ek kilo chalis").
- Top-of-ticket "Shop" chip (current stall name, voice-set: "Ramu ka thela"). Locks group by shop.
- Swipe left on a ticket = edit (new version), swipe right = unlock/remove (confirmation).

### S2: Capture sheet (live)

- Full-width bottom sheet over Bazaar. Live transcript in large type, partial words fading in. Waveform (₹ shape). Noise meter pill ("Thoda shor hai: phone paas laao"). Release to stop. Language auto-detected badge.

### S3: Clarify sheet (only if needed; one question max)

- Shows the parsed line with the **one** uncertain field highlighted in turmeric. Giant answer buttons: "₹40 per kilo" / "₹40 total". Also speaks the question. Also accepts voice answer.

### S4: Verify / Read-back sheet (the hero)

```
┌──────────────────────────────┐
│ 🔊 Reading back to seller…   │
│                              │
│   Tamatar · 1 kg             │
│        ₹ 40                  │  <- 64 px Space Grotesk
│   (₹40 per kg)               │
│  ┌ not 14 · it's 40 ┐        │  <- Confusable Pair chip, if relevant
│                              │
│  "Sahi hai?"  ◉ listening… 6s│  <- countdown ring
│ [ ⟲ Flip to seller ]         │
│ [ ✔ Sahi, lock it ] [ ✖ Galat]│  <- shopper fallback buttons (smaller)
└──────────────────────────────┘
```

- TTS speaks in seller language. Words highlight in sync.
- Voice "haan/sahi/houdu/yes" → confirm. "Nahi/galat/illa/no" → opens correction.
- **Confidence strip:** three tiny dots (item, qty, price) green/amber to show which field the system is least sure about.

### S5: Seller Flip Screen (full-screen takeover)

- Rotates 180° so text faces the seller. Background paper, text ink, ultra high contrast.
- Content (in seller's script, largest first): item name, qty, **price at 96 px**, ₹40 per kg.
- Two huge buttons bottom: green **"ಹೌದು / सही / Sahi"**, red **"ಇಲ್ಲ / गलत / Galat"**. Small line: "Shopper is confirming your price. Thank you!" (translated).
- Tapping confirm sets `SELLER_TAPPED`, flips back with Lock Seal animation.

### S6: Lock success (inline, not a new page)

- Seal stamps on the ticket; ticket gets a gold edge for 1.2 s; Fair Price Meter animates in; toast "Locked ₹40/kg · Ramu ka thela · 10:42".

### S7: Fair Price Meter (inline + detail sheet)

- Horizontal gauge: Great ▸ Fair ▸ High ▸ Very high with a needle. Under it: "Typically ₹32-₹42 in Jayanagar this week (n=37)". Button "Bargain Coach".
- **Bargain Coach sheet:** suggests a counter ("Try ₹35"). Shows negotiation timeline: ₹40 → ₹35 (asked) → ₹36 (final, locked). Only the final quote locks.

### S8: List (Boli List)

- Voice or type list creation. Chips for each item; checked automatically when locked; grey with "Not asked yet". Share with family (P2).

### S9: Bill (Bill Guard)

```
 Locked        Billed       Δ
 Tamatar 1kg   ₹40   ──     ₹40    ✓
 Pyaaz 1.5kg   ₹52.5 ──     ₹75    ▲ ₹22.5  [ Show seller ]
 ─────────────────────────────────
 Locked total  ₹92.5          Billed ₹115   Difference ₹22.5
 [ 🎙 Say bill amount ]  [ 📷 Scan bill ] (P2)
 [ Pay ₹115 via UPI ]  [ Pay locked ₹92.5 ] (UPI deep link)
```

- Match rows get a calm green tick; mismatch rows: chili Δ chip, shake, evidence line "You were told ₹35/kg at 10:44".

### S10: Dispute Card (full-screen, in seller's language)

- Polite template: "Namaste! Aapne mujhe pyaaz ₹35 kilo bataya tha (10:44). Bill mein ₹50 kilo hai. Kya hum dobara dekh sakte hain?" Kannada/English variants. Large ₹ values. "Shopper's record" footer. Buttons: "Seller agrees" (adjust bill), "Keep as billed". Share as image.

### S11: Diary

- Tabs: Today / Shops / Items. Today = receipts by shop. Items = sparkline of unit price over visits. Shops = Shop Steady score (consistency between quote and bill, shown as steady-ness, never "cheater").

### S12: Settings

- App language, seller language, voice speed (slow/normal), seller voice (male/female), sensitivity (noisy market preset), audio retention (Off / 24 h), data export, delete everything, theme, haptics/sound, Eyes-Free mode, developer panel (`?dev=1`): ASR adapter, confidences, raw transcript, state machine log.

### S13: Eyes-Free mode

- Screen shows only a giant mic and basket total (large). Everything else is spoken: "Locked. Tamatar ₹40 kilo. Total ₹40." Volume-button or headset-button triggers capture. Full screen-reader labels.

## 5. Components (build as reusable)

`MicButton`, `Waveform`, `NoiseMeter`, `LiveTranscript`, `TicketRow`, `LockSeal` (states: pending, locked, override, mrp), `PriceDisplay`, `ConfusableChip`, `ConfidenceDots`, `ReadbackSheet`, `SellerFlip`, `FairMeter`, `BargainTimeline`, `BudgetRing`, `BillDiffRow`, `DisputeCard`, `LangChip`, `Toast`, `NumberPadFallback` (56 px keys), `EmptyState`.

## 6. States to design for every screen

Empty · Loading · Listening · Low confidence · Too noisy · Offline · Mic denied · ASR error (fallback to typing) · Seller said no · Timeout · Success · Mismatch · Data deleted.

## 7. Microcopy (translate all; keep ≤ 8 words where possible)

| Key      | English                       | हिन्दी                 | ಕನ್ನಡ              |
| -------- | ----------------------------- | --------------------- | ----------------- |
| tagline  | Say it. Hear it. Lock it.     | बोलो, सुनो, लॉक करो    | ಹೇಳಿ, ಕೇಳಿ, ಲಾಕ್ ಮಾಡಿ |
| mic_hint | Hold & say the seller's price | पकड़ कर दाम बोलें        | ಹಿಡಿದು ಬೆಲೆ ಹೇಳಿ       |
| readback | Is this right?                | सही है?                | ಸರಿಯಾ?             |
| yes      | Yes, correct                  | हाँ, सही               | ಹೌದು, ಸರಿ           |
| no       | No, wrong                     | नहीं, गलत              | ಇಲ್ಲ, ತಪ್ಪು         |
| locked   | Price locked                  | दाम लॉक               | ಬೆಲೆ ಲಾಕ್            |
| noisy    | A bit noisy. Move closer.     | शोर है, पास आएं         | ಗದ್ದಲ, ಹತ್ತಿರ ಬನ್ನಿ    |
| mismatch | ₹{n} more than locked         | लॉक से ₹{n} ज़्यादा      | ಲಾಕ್‌ಗಿಂತ ₹{n} ಹೆಚ್ಚು |
| privacy  | We don't save your voice      | आपकी आवाज़ सेव नहीं होती | ನಿಮ್ಮ ಧ್ವನಿ ಉಳಿಸುವುದಿಲ್ಲ |

Copy rules: Never "proof", "legal", "cheated", "fraud". Say "your record", "what you were told", "let's check together".
(Have native speakers review Hindi and Kannada strings before release.)

## 8. Accessibility (non-negotiable)

- WCAG 2.2 AA minimum, AAA contrast on Seller Flip Screen.
- All interactions have voice + touch + keyboard alternatives.
- ARIA live region announces every state change ("Listening", "Price 40 rupees per kilo", "Locked").
- Screen reader order: price before item decoration. Seal has `aria-label="Price locked, confirmed by seller"`.
- Reduced motion: replace stamp with a quick fade + haptic.
- Large Text: layouts survive 200% font scale.
- Colour is never the only signal: mismatch uses ▲ icon + text; seals differ in shape (ring/barcode glyph).

## 9. Responsive and device

- Mobile-first 360-430 px. Support 320 px. Tablet/desktop centres a 430 px "phone column" with a side panel showing the dev/demo controls (useful on a projector).
- Safe-area insets respected; mic never covered by gesture bar.
- One-handed reach: all primary actions in the bottom 40%.

## 10. Performance budget (UI)

Initial JS ≤ 180 KB gz; fonts subsetted (Latin + Devanagari + Kannada, `font-display: swap`); animations on transform/opacity only; 60 fps on a ₹10,000 Android phone.

## 11. Wow details (include these)

1. **Seal thump** with haptic + "tak".
2. **₹-shaped waveform** while listening.
3. **Confusable chip:** "not 15 · it's 50" with two tiny stacked number tiles.
4. **Odometer price roll** when price is parsed.
5. **Flip-to-seller 3D rotate** with translated "Thank you" line.
6. **Paper receipt tear** animation when sharing receipt.
7. **Bargain timeline** with strikethrough prices cascading to final.
8. **Budget ring** that turns marigold → chili as it nears the cap and the app _speaks_ the warning.
9. **Demo Mode ghost hand** (tap indicators) for presentations.
10. **Easter egg:** triple-tap the logo plays a mandi vendor's "aao aao" chime.

## 12. Condensed one-shot prompt (paste into v0 / Lovable / Figma AI)

```
Design and build a mobile-first PWA called "PriceBoli — Say it. Hear it. Lock it."
A voice-first price assistant for Indian markets: the shopper holds a big mic, says the
seller's price ("tamatar ek kilo chalis rupaye"), the app speaks it back to the seller in
their language, and only after the seller says "sahi/haan/houdu" (or taps a giant button on
a flipped, seller-facing screen) is the price "locked" into the basket with a gold ₹ Lock Seal.
A Bill Guard compares billed amounts to locked prices and creates a polite dispute card.

Visual style: "sabzi-mandi warmth meets fintech trust". Warm cream paper (#FFF8EC), ink
(#1B1A17), leaf green (#0B7A4B), marigold (#F5A623), chili red (#D6402E). Fonts: Baloo 2
headings, Noto Sans (+Devanagari/Kannada) body, Space Grotesk tabular numerals for prices.
Line items look like paper receipt tickets with dashed perforated edges and a gold Lock Seal.
Radius 20px, soft warm shadows, 56px min tap targets, dark mode, WCAG AA.

Screens: onboarding (language, privacy promise, mic permission, practice lock); Bazaar home
(budget ring, ticket list with seals, Fair Price Meter, 96px marigold mic "HOLD & SAY");
capture sheet (live transcript, ₹-shaped waveform, noise pill); clarify sheet (one question);
read-back sheet (big price, "not 15 · it's 50" confusable chip, confidence dots, voice listening
ring, Flip-to-seller); Seller Flip full screen (rotated, 96px price in seller's script, giant
green/red buttons); Bargain Coach timeline; Boli List; Bill Guard table with mismatch rows;
Dispute Card in seller language; Diary (history, shops, price sparklines); Settings; Eyes-Free mode.

Interactions: Lock Seal stamp animation with squash + spark burst + haptic; odometer price roll;
3D flip-to-seller; mic breathing ring; shake on mismatch; respects prefers-reduced-motion.
Languages: English, हिन्दी, ಕನ್ನಡ UI and speech. Include empty/error/offline/noisy/denied states.
Include a Demo Mode (?demo=1) that replays scripted voice scenarios without a microphone.
Use realistic Bengaluru market sample data (tomato, onion, coriander, coconut, banana, milk).
```
