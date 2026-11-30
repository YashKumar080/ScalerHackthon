# PriceBoli — Technical Architecture, Parser Spec & Data

## 1. Stack (recommended; swap only with reason)

| Layer          | Choice                                                                                                                                                                        | Why                                                      |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| App            | **Vite + React 18 + TypeScript (strict)** PWA                                                                                                                                 | Fast, installable, no store approval; hackathon-friendly |
| Styling        | Tailwind CSS + CSS variables (tokens from file 02)                                                                                                                            | Fast theming, dark mode                                  |
| Motion         | Framer Motion                                                                                                                                                                 | Seal stamp, flip, sheets                                 |
| State          | Zustand + XState (Lock Loop state machine)                                                                                                                                    | Explicit, testable states                                |
| Storage        | **Dexie (IndexedDB)**                                                                                                                                                         | Offline-first, append-only ledger                        |
| PWA            | vite-plugin-pwa (Workbox)                                                                                                                                                     | Offline shell, installable                               |
| i18n           | i18next, JSON per language (en, hi, kn)                                                                                                                                       | Script-aware                                             |
| Voice in       | Adapter interface: `WebSpeechAdapter` (SpeechRecognition, hi-IN/kn-IN/en-IN), `ServerAsrAdapter` (hosted Indic ASR, e.g., Bhashini ASR pipeline or equivalent), `DemoAdapter` | Resilient; swap without UI change                        |
| Voice out      | `SpeechSynthesis` primary; `ServerTtsAdapter` fallback (Bhashini TTS or equivalent)                                                                                           | Offline-capable primary                                  |
| Parser         | **Pure TypeScript package** `@priceboli/parser`, zero deps, Vitest                                                                                                            | The heart; fully unit-tested                             |
| LLM (optional) | Structured JSON extraction only for low-confidence/complex utterances; called via backend proxy; never required for the happy path                                            | Keeps API keys off client, works offline without it      |
| Backend (thin) | Node + Fastify (or Supabase Edge Functions): `/asr`, `/tts`, `/translate`, `/prices`, `/health`                                                                               | Proxy secrets, crowd prices                              |
| DB (server)    | Postgres (Supabase) for crowd price aggregates (P2)                                                                                                                           | Optional                                                 |
| Tests          | Vitest (unit), Playwright (e2e, mobile viewport), axe-core (a11y)                                                                                                             |                                                          |

**Bhashini note:** Indian government language platform exposing ASR, TTS and machine translation for Indian languages; usage requires registering for credentials (API key + user id) and calling a pipeline config endpoint before inference. Keep credentials server-side. Check current docs at build time, since endpoints and service IDs change.

## 2. Architecture

```
┌────────────────────────── PWA (client) ──────────────────────────┐
│ UI (React)  ←→  LockLoop Machine (XState)  ←→  Stores (Zustand)  │
│                    │            │                    │           │
│              VoiceIn Adapter  Parser Pkg        Dexie Ledger     │
│          (WebSpeech|Server|Demo) (deterministic)  (append-only)  │
│                    │            │                                │
│              VoiceOut Adapter   FairPrice Engine (seed + crowd)  │
└────────────────────┬─────────────────────────────────────────────┘
                     │ (optional, online only)
              Thin API: /asr /tts /translate /prices (secrets live here)
```

**Offline rule:** The Lock Loop (capture→parse→readback→lock→basket→bill guard) must run with zero network if speech adapters are available on-device; otherwise degrade to the NumberPad + typed item flow.

## 3. Folder structure

```
/priceboli
  /apps/web
    /src
      /app (routes: bazaar, list, bill, diary, settings, onboarding)
      /components (see file 02 section 5)
      /features
        /lockloop (machine.ts, events.ts, guards.ts, LockLoopProvider.tsx)
        /voice (adapters/*.ts, vad.ts, tts.ts, yesno.ts)
        /basket, /bill, /fairprice, /dispute, /bargain, /list, /diary
      /i18n (en.json, hi.json, kn.json)
      /db (dexie.ts, ledger.ts, migrations.ts)
      /demo (scenarios.ts, DemoController.tsx)
      /styles (tokens.css, fonts.css)
  /packages/parser
    /src (numbers/{hi,kn,en}.ts, units.ts, items.ts, basis.ts, confusables.ts, parse.ts, readback.ts)
    /test (corpus.json from file 05, parse.spec.ts)
  /server (fastify app, adapters, rate limit)
  /docs (PRD + these files)
```

## 4. Lock Loop state machine (XState)

States: `idle → listening → transcribing → parsing → (needsClarification) → readback → awaitingConfirm → (correcting) → locked | rejected | overridden → idle`

| Event                    | From → To                                                             | Rule                                              |
| ------------------------ | --------------------------------------------------------------------- | ------------------------------------------------- |
| `MIC_DOWN`               | idle → listening                                                      | Start VAD; haptic 1 short                         |
| `MIC_UP` / `VAD_END`     | listening → transcribing                                              |                                                   |
| `TRANSCRIPT`             | transcribing → parsing                                                |                                                   |
| `PARSED(ok, conf ≥ 0.6)` | parsing → readback (or needsClarification if `ambiguity[]` non-empty) |                                                   |
| `PARSED(low)`            | parsing → idle + "please repeat"                                      | After 2 failures show NumberPad                   |
| `READBACK_DONE`          | readback → awaitingConfirm                                            | start 8 s yes/no listen                           |
| `CONFIRM_VOICE`          | awaitingConfirm → locked                                              | level `READBACK_CONFIRMED`                        |
| `CONFIRM_SELLER_TAP`     | awaitingConfirm → locked                                              | level `SELLER_TAPPED`                             |
| `REJECT`                 | awaitingConfirm → correcting                                          | seller said no; capture correction                |
| `TIMEOUT`                | awaitingConfirm → awaitingConfirm (show tap buttons)                  | never auto-lock                                   |
| `SHOPPER_OVERRIDE`       | awaitingConfirm → overridden                                          | requires explicit modal; level `SHOPPER_OVERRIDE` |

**Hard invariant (test it):** There is no transition into `locked` that does not originate from `CONFIRM_VOICE`, `CONFIRM_SELLER_TAP`, or a P2 `MRP_MATCHED` event. Add a property-based test.

## 5. Parser specification (`@priceboli/parser`)

### 5.1 Output contract

```ts
type Basis = 'PER_UNIT' | 'TOTAL_FOR_QTY' | 'ASSUMED_PER_UNIT';
type Unit = 'kg' | 'g' | 'l' | 'ml' | 'dozen' | 'piece' | 'bunch' | 'pack';

interface ParseResult {
  intent:
    'PRICE_QUOTE' | 'CONFIRM_YES' | 'CONFIRM_NO' | 'CORRECTION' | 'COUNTER_OFFER' | 'NO_INTENT';
  rawTranscript: string;
  normalizedTranscript: string; // numerals normalised, spellings unified
  language: 'hi' | 'kn' | 'en' | 'hinglish' | 'unknown';
  item?: {
    canonical: string;
    surface: string;
    category: 'produce' | 'dairy' | 'grocery' | 'other';
    loose: boolean;
    defaultUnit: Unit;
  };
  quantity?: { value: number; unit: Unit; grams?: number; surface: string };
  price?: { rupees: number; basis: Basis; surface: string };
  derived?: { unitPrice: number; unit: Unit; totalPrice: number }; // always computed
  confusable?: { chosen: number; alternative: number; chosenWord: string; altWord: string };
  ambiguity: Array<'PRICE_BASIS' | 'QUANTITY' | 'ITEM' | 'PRICE_VALUE'>;
  confidence: { item: number; qty: number; price: number; overall: number };
  explain: string[]; // human-readable parse trace, shown in dev panel
}
```

### 5.2 Rules

1. **Normalise:** lowercase, strip punctuation, unify spelling variants (Devanagari + Roman + Kannada script), map digits (Devanagari ०-९, Kannada ೦-೯, Latin).
2. **Numbers:** Implement complete 1-100 tables for Hindi and Kannada (with variant spellings), compounds for 100+ ("do sau pachaas", "dedh sau", "dhai sau", "saade teen sau"), fractions (aadha ½, paun ¾, sawa 1¼, dedh 1½, dhai 2½, paune N = N-¼, saade N = N+½), English including colloquial "one twenty" = 120, "two fifty" = 250, "fifty" = 50, "five rupees".
3. **Hindi 1-100 (reference, ASR will vary spellings; fuzzy match with edit distance ≤ 1 on length ≥ 5):**
   ek, do, teen, char, paanch, chhe, saat, aath, nau, das, gyarah, barah, terah, chaudah, pandrah, solah, satrah, atharah, unnis, bees, ikkis, baais, teis, chaubis, pachchis, chhabbis, sattais, atthais, unatis, tees, ikatis, battis, tentis, chauntis, paintis, chhattis, saintis, adtis, untalis, chalis, iktalis, bayalis, taintalis, chauvalis, paintalis, chhiyalis, saintalis, adtalis, unchas, pachaas, ikyavan, baavan, trepan, chauvan, pachpan, chhappan, sattavan, atthavan, unsath, saath, iksath, baasath, tirsath, chausath, painsath, chhiyasath, sarsath, adsath, unhattar, sattar, ikhattar, bahattar, tihattar, chauhattar, pachhattar, chhihattar, satattar, athattar, unasi, assi, ikyasi, bayasi, tirasi, chaurasi, pachasi, chhiyasi, satasi, athasi, nawasi, nabbe, ikyanave, baanave, tiranave, chauranave, pachanave, chhiyanave, sattanave, atthanave, ninyanave, sau.
4. **Kannada reference:** ondu 1, eradu 2, mooru 3, naalku 4, aidu 5, aaru 6, eelu 7, entu 8, ombattu 9, hattu 10, hannondu 11, hanneradu 12, hadimooru 13, hadinaalku 14, hadinaidu 15, hadinaaru 16, hadinelu 17, hadinentu 18, hhandombattu 19, ippattu 20, muvattu 30, nalavattu 40, aivattu 50, aravattu 60, eppattu 70, embattu 80, tombattu 90, nooru 100; compounds ippattu-ondu 21, etc. Include script (ಒಂದು…) forms. **Verify every table with a native speaker.**
5. **Units:** kilo/kg/kilogram/किलो/ಕಿಲೋ/ಕೆಜಿ → kg; gram/gm/ग्राम → g; paav/पाव (250 g), aadha kilo; litre/liter/ltr/लीटर; dozen/darjan/दर्जन; piece/pcs/ek (countable); gaddi/gaddhi/kattu/bunch/ಕಟ್ಟು → bunch; each/ek ka/"paanch ka" → piece.
6. **Basis rules:**
   - R1: price followed by per-markers (`kilo`, `per`, `ka`, `ke`, `rupaye kilo`, `/kg`, `ಕಿಲೋಗೆ`) → `PER_UNIT`.
   - R2: quantity then price with no per-marker → `TOTAL_FOR_QTY`; always derive and display unit price.
   - R3: price only (no qty) → `ASSUMED_PER_UNIT` using item default unit; **read back the assumption**; add `PRICE_BASIS` ambiguity only if the item has variable selling units (e.g., banana: kg vs dozen vs each).
   - R4: price implausible vs seed band by > 5× → add `PRICE_VALUE` ambiguity and read back digit by digit.
7. **Confusable pairs (always set `confusable`):**
   Hindi: 13/30 (terah/tees), 14/40 (chaudah/chalis), 15/50 (pandrah/pachaas), 16/60 (solah/saath), 17/70 (satrah/sattar), 18/80 (atharah/assi), 19/90 (unnis/nabbe), 25/75 (pachchis/pachhattar), 24/44 etc. as low priority.
   Kannada: 20/70 (ippattu/eppattu), 50/60 (aivattu/aravattu), 30/80? (muvattu/embattu) low, 14/40 (hadinaalku/nalavattu), 17/70 (hadinelu/eppattu), 18/80 (hadinentu/embattu).
   English: 13/30, 14/40, 15/50, 16/60, 17/70, 18/80, 19/90.
   Behaviour: readback includes digits + contrast ("Forty, four-zero. Not fourteen.") and the UI shows `ConfusableChip`.
8. **Intents:** yes/no lexicon (hi: haan, ha, ji, sahi, theek hai, bilkul, correct; no: nahi, nahin, galat, ruko; kn: houdu, sari, aagutte, correct; no: illa, beda, tappu; en: yes, correct, right, okay, no, wrong). Correction pattern: "nahi nahi, X nahi, Y" → CORRECTION(price=Y). Counter-offer pattern: "<n> mein de do", "kam karo", "<n> lagao", "<n> laga do", "thoda kam".
9. **Item canonicalisation:** map surface forms (tamatar, tomato, ಟೊಮೇಟೊ, टमाटर; pyaaz, kanda, eerulli, onion; aloo, batata, alugadde, potato; dhaniya, kothambari, coriander; nimbu, lemon, nimbehannu; kele, bale hannu, banana; nariyal, thengina kai, coconut; doodh, haalu, milk; anda, motte, egg; chawal, akki, rice; dal, bele, toor dal; mirchi, menasinakayi, chilli; ...). Unknown item → keep surface text, `ITEM` confidence 0.5, still lockable.
10. **Confidence:** price confidence derived from ASR confidence × parse certainty × confusable penalty (−0.2). Lock requires confirmation regardless of confidence.
11. **Money math:** Use integer paise internally. `₹52.5` is `5250`. Never use floats for money.

### 5.3 Readback generator (`readback.ts`)

`buildReadback(parse, sellerLang)` returns `{ spoken: string, display: string, ssml?: string, highlightWords: string[] }`. Template per language, e.g. Hindi: "{item}, {qty} {unit}, {price} rupaye{, yaani {unitPrice} rupaye {unit}}. Sahi hai?" Add digit read-back for confusables. Numbers spoken as words in the target language (not digits) for best TTS pronunciation; digits shown on screen.

## 6. Data model (Dexie)

```ts
interface Basket {
  id: string;
  shopId?: string;
  createdAt: number;
  budgetPaise?: number;
  status: 'open' | 'billed' | 'closed';
}

interface LockEntry {
  // APPEND-ONLY. Never update/delete rows; supersede with new version.
  id: string;
  basketId: string;
  shopId?: string;
  version: number;
  supersedes?: string;
  supersedeReason?: 'CORRECTION' | 'USER_EDIT' | 'SELLER_REVISION';
  createdAt: number; // epoch ms
  item: { canonical: string; surface: string; category: string; loose: boolean };
  quantity: { value: number; unit: string };
  pricePaise: number; // as quoted
  basis: 'PER_UNIT' | 'TOTAL_FOR_QTY' | 'ASSUMED_PER_UNIT';
  unitPricePaise: number;
  totalPaise: number;
  verification: 'READBACK_CONFIRMED' | 'SELLER_TAPPED' | 'MRP_MATCHED' | 'SHOPPER_OVERRIDE';
  transcript: string;
  sellerLang: string;
  shopperLang: string;
  parseConfidence: number;
  confusableShown: boolean;
  audioSha256?: string; // only if user opted in to hashing
  geo?: { gridId: string }; // coarse ~500 m grid, opt-in
  negotiation?: Array<{ at: number; paise: number; by: 'SELLER' | 'SHOPPER' }>;
}

interface BillLine {
  id: string;
  basketId: string;
  lockId: string;
  billedPaise: number;
  source: 'VOICE' | 'TYPED' | 'OCR';
  at: number;
}
interface Shop {
  id: string;
  name: string;
  type: 'thela' | 'kirana' | 'mandi' | 'supermarket' | 'other';
  gridId?: string;
  createdAt: number;
}
interface PriceObs {
  id: string;
  itemCanonical: string;
  unit: string;
  unitPricePaise: number;
  gridId?: string;
  day: string;
  level: string;
}
interface Settings {
  appLang;
  shopperLang;
  sellerLang;
  voiceSpeed;
  sellerVoice;
  audioRetention: 'off' | '24h';
  haptics;
  sound;
  theme;
  eyesFree;
  demo;
}
interface Dispute {
  id: string;
  lockId: string;
  billedPaise: number;
  lang: string;
  createdAt: number;
  outcome?: 'AGREED' | 'KEPT_AS_BILLED';
}
```

**Ledger integrity:** Each LockEntry stores `prevHash` (SHA-256 of prior entry in the same basket) + `hash`. Display as "Record intact ✓" in Diary. (Tamper-evident; do not market as blockchain.)

## 7. Fair Price Engine

- Seed file `fairprice.seed.json`: per item, per city (start Bengaluru), unit price band `{p10, p50, p90}` and `asOf` date. **Illustrative placeholder values for the hackathon; label "sample data" in the UI and in `README` until real sources are wired.**
- Meter bands: `Great < p25`, `Fair p25-p75`, `High p75-p90`, `Very high > p90`.
- Crowd (P2): aggregate only L1+ locks, per grid + day, k ≥ 5, trimmed (drop top/bottom 10%), weighted by recency.
- Bargain Coach: suggested counter = `max(p25, 0.9 × quoted)` rounded to nearest ₹1 (or ₹5 if > ₹100).

### Seed sample (illustrative, Bengaluru, ₹/unit)

| Item             | Unit  | p10            | p50 | p90 |
| ---------------- | ----- | -------------- | --- | --- |
| Tomato           | kg    | 25             | 36  | 50  |
| Onion            | kg    | 28             | 38  | 55  |
| Potato           | kg    | 28             | 35  | 48  |
| Coriander        | bunch | 5              | 10  | 15  |
| Lemon            | piece | 3              | 5   | 8   |
| Banana (yelakki) | kg    | 55             | 75  | 100 |
| Coconut          | piece | 28             | 38  | 50  |
| Green chilli     | kg    | 60             | 90  | 130 |
| Carrot           | kg    | 40             | 55  | 80  |
| Milk (packaged)  | l     | MRP-controlled |     |     |

## 8. Voice details

- **Hold-to-speak** default (reduces ambient capture). VAD: energy + zero-crossing; stop after 1.2 s trailing silence; cap 10 s; pre-roll 300 ms.
- **Noise estimate:** RMS of first 300 ms vs speech peak; show noise pill when SNR < 10 dB.
- **TTS:** pick best available voice for `hi-IN`/`kn-IN`/`en-IN`; fallback to server TTS; speed 0.9 default for sellers; always pair with on-screen text.
- **Yes/No listen:** short grammar-biased recognition; also accept head-level amplitude "uh-huh" as _not sufficient_ (never auto-lock on non-lexical sounds).
- **Barge-in:** Seller speaking during readback pauses TTS and listens.
- **Echo guard:** Mute mic while TTS plays except for the barge-in detector.

## 9. API (thin server; all optional online features)

| Route                   | Body                               | Returns                                                                         |
| ----------------------- | ---------------------------------- | ------------------------------------------------------------------------------- |
| `POST /asr`             | audio (webm/opus, ≤ 10 s), `lang`  | `{ transcript, confidence, alternatives[] }`                                    |
| `POST /tts`             | `{ text, lang, voice, speed }`     | audio/mpeg stream                                                               |
| `POST /translate`       | `{ text, from, to }`               | `{ text }`                                                                      |
| `POST /parse-assist`    | `{ transcript, lang, candidates }` | Strict-JSON ParseResult patch from LLM (only if deterministic parse conf < 0.6) |
| `GET /prices?item&grid` |                                    | `{ p10, p50, p90, n, asOf }`                                                    |
| `POST /prices/obs`      | PriceObs (L1+ only)                | 204                                                                             |

Rate-limit by IP + device id; reject audio > 10 s; strip metadata; no audio persisted server-side; logs exclude transcripts.

**LLM assist prompt (system):** "You convert a short Indian-market price utterance into JSON matching the schema. Do not invent values. If a number or unit is unclear, set the field to null and add it to `ambiguity`. Prefer the deterministic candidates provided. Output JSON only." Validate output with Zod; on failure ignore.

## 10. Security and privacy engineering

- Secrets in server env only: `ASR_API_KEY`, `TTS_API_KEY`, `LLM_API_KEY`.
- CSP strict; no third-party trackers; self-hosted fonts.
- IndexedDB data encrypted at rest only if user sets PIN (optional, WebCrypto AES-GCM).
- "Delete everything" wipes IndexedDB, caches, service worker.
- Export: JSON + CSV.
- No analytics by default; if added, event-only (no transcripts), opt-in.

## 11. Performance and quality gates

- Parser: < 5 ms per utterance; 100% of corpus run in < 1 s.
- Lock Loop e2e (demo adapter) < 1.5 s excluding speech time.
- Lighthouse mobile: Perf ≥ 90, A11y ≥ 95, PWA pass.
- `axe` zero serious violations on all screens in all 3 languages.
- Coverage: parser ≥ 90% lines; machine invariants property-tested.

## 12. Demo Mode (F-11) spec

`?demo=1` shows a floating "Demo" panel with 5 one-tap scenarios. Each scenario is a list of timed steps `{ at, type: 'SAY'|'SELLER_SAYS'|'TAP', value }` that feed the **real** parser, state machine and UI through `DemoAdapter` (voice-in) and a silent/real TTS. Scenarios:

1. **Happy path:** "tamatar ek kilo chalis rupaye" → readback → seller "haan" → seal.
2. **Confusable catch:** "nimbu... pandrah" (parsed 15) vs seller says "pachaas" → correction → lock 50 or 15 with chip.
3. **Bargain:** "chalis" → "tees mein de do" → "chalo, tees" → lock 30.
4. **Translate (Hindi→Kannada):** Hindi shopper, Kannada seller; readback in Kannada; seller taps Flip Screen.
5. **Bill Guard:** billed ₹75 vs locked ₹52.5 → mismatch → Dispute Card in Kannada.
