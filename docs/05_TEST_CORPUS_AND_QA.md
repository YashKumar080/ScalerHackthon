# PriceBoli — Test Corpus & QA Checklist

Convert section 1 into `corpus.json`. `must` = 100% required. Prices in ₹. `basis`: PU = PER_UNIT, TQ = TOTAL_FOR_QTY, AP = ASSUMED_PER_UNIT. "clarify" = parser must raise the named ambiguity.
**Native-speaker review is required for all Hindi and Kannada rows before release.**

## 1. Parser corpus

| #   | Utterance                                   | Expect item  | Qty     | Price / basis | Derived unit price | Flags                                                              | Must |
| --- | ------------------------------------------- | ------------ | ------- | ------------- | ------------------ | ------------------------------------------------------------------ | ---- |
| 1   | tamatar ek kilo chalis rupaye               | tomato       | 1 kg    | 40 TQ         | 40/kg              | confusable 40/14                                                   | ✔    |
| 2   | tamatar chalis rupaye kilo                  | tomato       | none    | 40 PU         | 40/kg              | confusable 40/14                                                   | ✔    |
| 3   | pyaaz dedh kilo sattar                      | onion        | 1.5 kg  | 70 TQ         | 46.67/kg           | confusable 70/17                                                   | ✔    |
| 4   | aadha kilo aloo tees rupaye                 | potato       | 0.5 kg  | 30 TQ         | 60/kg              | confusable 30/13                                                   | ✔    |
| 5   | dhaniya ek gaddi das rupaye                 | coriander    | 1 bunch | 10 TQ         | 10/bunch           |                                                                    | ✔    |
| 6   | nimbu paanch ka                             | lemon        | none    | 5 PU (each)   | 5/piece            |                                                                    | ✔    |
| 7   | kele ek darjan saath rupaye                 | banana       | 1 dozen | 60 TQ         | 5/piece (60/dozen) | confusable 60/16                                                   | ✔    |
| 8   | chicken dhai sau kilo                       | chicken      | none    | 250 PU        | 250/kg             |                                                                    | ✔    |
| 9   | sawa kilo bhindi pachaas                    | okra         | 1.25 kg | 50 TQ         | 40/kg              | confusable 50/15                                                   | ✔    |
| 10  | paav bhar mirchi das rupaye                 | green chilli | 250 g   | 10 TQ         | 40/kg              |                                                                    | ✔    |
| 11  | dhai kilo gajar, paintalis                  | carrot       | 2.5 kg  | 45 TQ         | 18/kg              |                                                                    |      |
| 12  | paune do kilo aloo, pachaas                 | potato       | 1.75 kg | 50 TQ         | 28.57/kg           | confusable 50/15                                                   |      |
| 13  | do sau pachaas ka paneer aadha kilo         | paneer       | 0.5 kg  | 250 TQ        | 500/kg             |                                                                    |      |
| 14  | tomato ondu kilo nalavattu rupayi           | tomato       | 1 kg    | 40 TQ         | 40/kg              | confusable 40/14                                                   | ✔    |
| 15  | eerulli eradu kilo eppattu rupayi           | onion        | 2 kg    | 70 TQ         | 35/kg              | confusable 70/20                                                   | ✔    |
| 16  | kothambari ondu kattu hattu rupayi          | coriander    | 1 bunch | 10 TQ         | 10/bunch           |                                                                    | ✔    |
| 17  | thengina kai muvattu aidu rupayi            | coconut      | none    | 35 PU (each)  | 35/piece           |                                                                    |      |
| 18  | ಟೊಮೇಟೊ ಒಂದು ಕೆಜಿ ನಲವತ್ತು ರೂಪಾಯಿ                 | tomato       | 1 kg    | 40 TQ         | 40/kg              | confusable 40/14                                                   | ✔    |
| 19  | टमाटर एक किलो चालीस रुपये                     | tomato       | 1 kg    | 40 TQ         | 40/kg              | confusable 40/14                                                   | ✔    |
| 20  | coconut thirty five rupees each             | coconut      | none    | 35 PU         | 35/piece           |                                                                    | ✔    |
| 21  | two kilo rice one twenty                    | rice         | 2 kg    | 120 TQ        | 60/kg              | colloquial hundreds                                                | ✔    |
| 22  | one dozen bananas sixty rupees              | banana       | 1 dozen | 60 TQ         | 5/piece            |                                                                    | ✔    |
| 23  | milk half litre twenty seven                | milk         | 0.5 l   | 27 TQ         | 54/l               | packaged; MRP hint                                                 |      |
| 24  | tamatar chalis                              | tomato       | none    | 40 AP (kg)    | 40/kg              | basis assumed, read back assumption                                | ✔    |
| 25  | kele pachaas                                | banana       | none    | 50 AP         |                    | **clarify PRICE_BASIS** (kg/dozen/each)                            | ✔    |
| 26  | pyaaz sau rupaye kilo                       | onion        | none    | 100 PU        | 100/kg             | PRICE_VALUE (>5× band) → digit readback                            | ✔    |
| 27  | aloo pandrah rupaye kilo                    | potato       | none    | 15 PU         | 15/kg              | confusable 15/50, PRICE_VALUE (low)                                | ✔    |
| 28  | mirchi saade barah rupaye                   | chilli       | none    | 12.5 AP       |                    | paise handling = 1250 paise                                        |      |
| 29  | gobhi ek piece tees                         | cauliflower  | 1 piece | 30 TQ         | 30/piece           |                                                                    |      |
| 30  | tamatar ek kilo forty, pyaaz ek kilo thirty | —            | —       | —             | —                  | **two items in one utterance → parse first, queue second, or ask** |      |

## 2. Intent and correction cases

| #   | Utterance                        | Context          | Expect                                         | Must |
| --- | -------------------------------- | ---------------- | ---------------------------------------------- | ---- |
| 31  | haan sahi hai                    | awaiting confirm | CONFIRM_YES                                    | ✔    |
| 32  | houdu sari                       | awaiting confirm | CONFIRM_YES                                    | ✔    |
| 33  | yes correct                      | awaiting confirm | CONFIRM_YES                                    | ✔    |
| 34  | nahi galat                       | awaiting confirm | CONFIRM_NO                                     | ✔    |
| 35  | illa tappu                       | awaiting confirm | CONFIRM_NO                                     | ✔    |
| 36  | nahi nahi, pachaas nahi, pandrah | pending price 50 | CORRECTION → 15, confusable chip 15/50         | ✔    |
| 37  | nahi, paintalis                  | pending price 40 | CORRECTION → 45                                | ✔    |
| 38  | tees mein de do                  | pending quote 40 | COUNTER_OFFER 30                               | ✔    |
| 39  | thoda kam karo                   | pending quote 40 | COUNTER_OFFER (no value) → ask amount          |      |
| 40  | chalo theek hai tees             | after counter 30 | CONFIRM_YES, locked price 30 (not 40)          | ✔    |
| 41  | bhaiya kaise ho                  | idle             | NO_INTENT                                      | ✔    |
| 42  | uh um haan haan                  | awaiting confirm | CONFIRM_YES (disfluency tolerant)              |      |
| 43  | haan... nahi nahi                | awaiting confirm | **No lock**; treat as NO or re-ask (ambiguous) | ✔    |
| 44  | (silence / noise only)           | awaiting confirm | TIMEOUT → show buttons, never lock             | ✔    |

## 3. ASR-error robustness (feed misspelled transcripts)

| Heard (bad ASR)                 | Should resolve to                                                              |
| ------------------------------- | ------------------------------------------------------------------------------ |
| "tamatar ek kilo chaalis rupye" | tomato 1 kg 40                                                                 |
| "pyaz dedh kilo satar"          | onion 1.5 kg 70 + confusable flag (satar could be 17 or 70 → read back digits) |
| "aloo paav sau"                 | potato, price 100 PU? Ambiguous → clarify                                      |
| "nimbu 5 ka"                    | lemon 5 each                                                                   |
| "kothimbir ondu kattu 10"       | coriander 1 bunch 10                                                           |

Rule: if two numerals are within edit distance 1 and both plausible, set `confusable` and force digit readback.

## 4. Property tests (machine and money)

1. For any random sequence of events, state `locked` is only reachable via CONFIRM_VOICE / CONFIRM_SELLER_TAP / MRP_MATCHED.
2. Sum of line totals in paise equals basket total for 1,000 random baskets (no float drift).
3. `applyCorrection` never changes item or quantity unless explicitly corrected.
4. Ledger: editing creates a new version, old row unchanged; hash chain validates; tampering one row fails verification.
5. No audio Blob/ArrayBuffer persisted in IndexedDB with default settings.

## 5. Bill Guard seeded tests

| Locked              | Billed        | Expected                                                               |
| ------------------- | ------------- | ---------------------------------------------------------------------- |
| ₹40                 | ₹40           | match (green)                                                          |
| ₹52.50              | ₹75           | mismatch +₹22.50, evidence line shows time and shop                    |
| ₹30                 | ₹25           | favourable diff shown neutrally (not alarming)                         |
| ₹0 lines not locked | ₹20           | "Not locked" state, offer to add retrospectively as `SHOPPER_OVERRIDE` |
| rounding            | ₹52 vs ₹52.50 | within ₹1 rounding tolerance flag (setting)                            |

## 6. Manual QA checklist

**Voice and environment**

- [ ] Quiet room, market noise (play 70 dB stall audio), outdoors windy, headset mic
- [ ] Hindi, Kannada, English, Hinglish speakers (include 2 native Kannada speakers and 2 non-native)
- [ ] Fast and slow speakers; elderly voice; female/male voice
- [ ] Seller answers in a different language from the shopper

**Trust loop**

- [ ] Cannot lock without confirm (try every UI path, the back button, double taps, backgrounding)
- [ ] Timeout never locks
- [ ] Seller says "no": correction flow works
- [ ] Confusable chip shown for each pair in PRD

**UI**

- [ ] 320 px, 360 px, 390 px, 430 px widths; dark mode; 200% font; landscape
- [ ] All three scripts render without tofu (□) glyphs
- [ ] Seal animation 60 fps on a low-end Android
- [ ] Reduced motion variant
- [ ] Screen reader (TalkBack) full Lock Loop eyes-free

**Offline and PWA**

- [ ] Install to home screen; airplane mode full loop; offline banner; data persists after restart

**Privacy**

- [ ] Mic indicator visible only while holding
- [ ] Delete everything clears DB and caches
- [ ] Network tab shows no audio upload unless ServerAsr selected, and no transcripts in server logs

**Copy and legal**

- [ ] Search the codebase for "proof", "legal", "binding", "fraud", "cheat": none in user-facing strings
- [ ] Sample data labelled as sample

**Usability test (5 users, 10 min each)**

- [ ] Task 1: lock tomatoes unaided. Task 2: handle a corrected price. Task 3: find mismatch in Bill Guard. Record success, time, confusion points.
