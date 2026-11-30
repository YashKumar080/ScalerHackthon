# PriceBoli — AI Coder Master Prompt (phase by phase)

> Paste **Section 0** once at the start. Then paste one phase at a time. After each phase the coder must stop, summarise what was built, show how to run it, and wait for "next".
> Attach as context: `01_PRD.md`, `02_UI_UX_DESIGN_PROMPT.md`, `03_TECH_ARCHITECTURE_AND_DATA.md`, `05_TEST_CORPUS_AND_QA.md`.

---

## Section 0: Role and global rules (paste first)

```
You are a senior full-stack engineer and product designer building "PriceBoli": a voice-first
PWA for Indian markets. A shopper says the seller's price; the app speaks it back to the seller
in their language; only after the seller confirms (voice yes or a tap on a seller-facing flip
screen) is the price locked into the basket. A Bill Guard later compares billed vs locked.

Source of truth: the attached PRD (01), UI/UX prompt (02), tech spec (03), test corpus (05).
If anything conflicts, the PRD wins, then 03, then 02.

NON-NEGOTIABLE RULES
1. NO SILENT LOCKS: no code path may create a lock without CONFIRM_VOICE, CONFIRM_SELLER_TAP
   or MRP_MATCHED. Add a test that enforces this invariant.
2. Money is integer paise. Never floats for money.
3. The parser is a pure, dependency-free TypeScript package with unit tests built FIRST from
   the corpus (test-driven). UI comes after the parser passes.
4. Offline-first: the Lock Loop must run with no network (typed/NumberPad fallback if speech
   is unavailable). Server features are optional enhancements.
5. Privacy: never store raw audio by default; never log transcripts on the server; no
   third-party analytics.
6. Accessibility: WCAG 2.2 AA, 56px tap targets, ARIA live announcements, reduced-motion support.
7. Never claim the app is legally binding. Copy says "your record" / "what you were told".
8. Real implementation only. No placeholder "TODO" screens. If something must be mocked
   (e.g., crowd prices), label it clearly as sample data in the UI and README.
9. Every phase ends with: (a) what changed, (b) run instructions, (c) test results,
   (d) known gaps, (e) a screenshot description or file list. Then STOP and wait.
10. Keep code clean: strict TS, small modules, meaningful names, no dead code, comments only
    where intent is non-obvious.

TECH: Vite + React 18 + TypeScript strict, Tailwind + CSS variables, Framer Motion, Zustand,
XState, Dexie, i18next (en/hi/kn), vite-plugin-pwa, Vitest, Playwright, axe-core. Thin Node
Fastify server for /asr /tts /translate /parse-assist /prices (secrets server-side).

Confirm you understood, list the 10 phases you will follow, and ask me ONLY blocking
questions (max 3). Otherwise start Phase 0 when I say "go".
```

---

## Phase 0: Scaffold and tooling

```
PHASE 0: Scaffold.
- Create a monorepo (pnpm workspaces): apps/web, packages/parser, server, docs.
- Configure TS strict, ESLint, Prettier, Vitest, Playwright, commit hooks.
- Copy design tokens from 02 (light + dark) into tokens.css; self-host fonts (Baloo 2,
  Baloo Tamma 2, Noto Sans + Devanagari + Kannada, Space Grotesk) subsetted with swap.
- PWA manifest (name PriceBoli, theme #0B7A4B, background #FFF8EC, maskable icons),
  service worker via vite-plugin-pwa.
- i18n skeleton with en/hi/kn JSON and a language switcher.
- Add the docs files into /docs.
ACCEPTANCE: `pnpm i && pnpm dev` runs; `pnpm test` runs (zero tests ok); Lighthouse PWA
installable; dark/light toggle works. Then STOP.
```

## Phase 1: Parser package (TDD, most important phase)

```
PHASE 1: @priceboli/parser per spec 03 section 5.
1. FIRST convert the corpus in 05 into /packages/parser/test/corpus.json and write
   parse.spec.ts that runs every case. Tests must fail initially.
2. Implement: normaliser (Devanagari/Kannada/Latin digits and spellings), number grammars
   (hi 1-100 + compounds + fractions dedh/dhai/sawa/paune/saade, kn 1-100, en incl. "one twenty"),
   units, item canonicalisation, basis rules R1-R4, confusable pairs, intents
   (yes/no/correction/counter-offer), money math in paise, readback generator
   (hi/kn/en) with digit read-back for confusables, and the explain[] trace.
3. Fuzzy matching for ASR spelling variants (edit distance <= 1 for words length >= 5).
4. Export a clean API: parseUtterance(text, ctx), buildReadback(parse, sellerLang),
   parseYesNo(text, lang), applyCorrection(prevParse, text).
ACCEPTANCE: >= 97% of corpus passes; 100% of "must" cases pass; coverage >= 90%;
benchmark < 5 ms/utterance. Print a pass/fail table by category. Then STOP.
```

## Phase 2: Voice I/O adapters

```
PHASE 2: Voice layer in apps/web/src/features/voice.
- VoiceIn interface + WebSpeechAdapter (hi-IN, kn-IN, en-IN), ServerAsrAdapter
  (MediaRecorder webm/opus -> POST /asr), DemoAdapter (scripted).
- VAD (energy + zero-crossing, 300 ms pre-roll, 1.2 s trailing silence, 10 s cap),
  noise estimate and SNR pill logic, hold-to-speak and Space-bar support.
- VoiceOut: SpeechSynthesis with best-voice picker per language, rate setting, word-boundary
  events for highlight sync, ServerTtsAdapter fallback.
- Yes/No listener using parseYesNo with an 8 s window, barge-in and echo guard.
- Adapter fallback chain with a visible dev panel (?dev=1).
ACCEPTANCE: A test page lets me speak and see transcript + parse JSON live; TTS speaks a
Hindi, Kannada and English readback; adapters swappable by a setting. Then STOP.
```

## Phase 3: Lock Loop state machine + data layer

```
PHASE 3: XState Lock Loop exactly as table in 03 section 4, Dexie schema in 03 section 6.
- Append-only ledger with versioning, supersede reasons, prevHash/hash chain,
  "record intact" verification function.
- Property-based test (fast-check): no path reaches `locked` without an allowed confirm event.
- Zustand selectors for basket totals (paise math) and budget.
- Seed Fair Price data from 03 section 7 as sample data.
ACCEPTANCE: Unit tests for machine and ledger pass; invariant test passes; I can drive the
machine from a debug page with the DemoAdapter. Then STOP.
```

## Phase 4: Core UI (Bazaar, capture, clarify, readback, lock)

```
PHASE 4: Build screens S1-S6 from 02 with the design system.
- Components: MicButton, Waveform (₹ silhouette), NoiseMeter, LiveTranscript, TicketRow with
  perforated edges, LockSeal (stamp animation + haptic + "tak" sound, reduced-motion variant),
  PriceDisplay (odometer), ConfusableChip, ConfidenceDots, ReadbackSheet, Toast, NumberPad.
- Wire to the Lock Loop machine. Every state has a designed UI (listening, low confidence,
  noisy, clarify, readback, timeout, rejected, locked).
- Empty state with example phrases in the user's language.
- ARIA live region announces each state.
ACCEPTANCE: Full happy path works via demo adapter and real mic: hold mic -> transcript ->
parse -> spoken readback -> "haan" -> seal stamps and ticket appears with correct totals.
Playwright e2e for the happy path at 390x844. Then STOP.
```

## Phase 5: Seller Flip Screen + Translate mode + Bargain Coach

```
PHASE 5: F-07, F-21, F-22.
- Seller Flip Screen with 3D rotate, giant price in seller script, giant confirm/deny buttons,
  AAA contrast, translated thank-you line.
- Translate mode: separate shopper language and seller language; readback and Flip Screen in
  seller language via parser readback templates (+ /translate for free-text item names only).
- Bargain Coach: capture counter-offers, timeline UI, only final confirmed quote locks,
  suggested counter from Fair Price bands.
ACCEPTANCE: Demo scenarios 3 and 4 from 03 section 12 run end to end. Then STOP.
```

## Phase 6: Basket, Fair Price Meter, Boli List, Diary

```
PHASE 6: F-09, F-13, F-17, F-18, F-19.
- Basket editing by voice and touch (versioned edits), budget ring with spoken warning,
  Fair Price Meter inline + detail sheet, Boli List (voice/typed, auto-tick on lock),
  Diary (today/shops/items with sparklines, record-intact badge, Shop Steady score).
ACCEPTANCE: Totals correct to the paisa across 20 randomized baskets (test). Then STOP.
```

## Phase 7: Bill Guard, Dispute Card, UPI handoff, Receipt share

```
PHASE 7: F-14, F-15, F-16, F-20.
- Bill screen: per-line billed amounts by voice/typed, diff highlighting, evidence line.
- Dispute Card in seller language (hi/kn/en templates), polite copy per 02, share as image
  (html-to-image) and print-friendly.
- UPI deep link generator (upi://pay?pa=&pn=&am=&cu=INR&tn=) using the chosen total;
  user enters payee VPA; no payments processed in-app.
- Receipt image with perforated top/bottom and paper-tear animation.
ACCEPTANCE: Demo scenario 5 end to end; mismatch detection test with 10 seeded cases >= 95%. STOP.
```

## Phase 8: Offline, Demo Mode, Eyes-Free, Settings, Privacy

```
PHASE 8: F-10, F-11, F-12, F-24 (+ settings S12).
- Offline: verify the full Lock Loop in airplane mode (NumberPad fallback if no speech).
- Demo Mode (?demo=1): floating panel with the 5 scenarios, ghost-hand tap indicators,
  step timing control, reset button.
- Eyes-Free mode with spoken confirmations and headset/volume button trigger where possible.
- Settings: languages, voice speed, audio retention (Off/24h), export JSON/CSV, delete everything.
- Consent and privacy sheet; verify no audio blobs in IndexedDB by default (test).
ACCEPTANCE: Demo Mode runs all scenarios with the network disabled. Then STOP.
```

## Phase 9: Polish, performance, accessibility, hardening

```
PHASE 9: Quality pass.
- Run axe on every screen x 3 languages; fix all serious/critical issues.
- Check 200% font scale, 320px width, dark mode, reduced motion, RTL-safe layout.
- Lighthouse mobile targets from 03 section 11; bundle <= 180 KB gz initial.
- Error boundaries, offline banners, empty states, mic-denied recovery.
- Security: CSP, rate limits on server, input validation (Zod), no secrets in client.
- Replace any placeholder copy; have all strings in i18n.
ACCEPTANCE: Report of all gates with numbers. Then STOP.
```

## Phase 10: Docs and hackathon packaging

```
PHASE 10: Packaging.
- README with one-command run, env vars, architecture diagram, privacy statement, limits
  (sample price data, not legal advice), and a "How the Lock Loop works" explainer.
- /docs/DEMO.md with the 3-minute script from 06.
- Seed data + deploy config (Vercel/Netlify for web, Fly/Render for server).
- Record a checklist of the 5 demo scenarios with expected visuals.
ACCEPTANCE: Fresh clone -> `pnpm i && pnpm dev` -> demo works. Then STOP.
```

---

## Reusable follow-up prompts

**Bug triage:** "Reproduce this bug with a failing test first, then fix, then show the test passing. Do not change unrelated files."

**Parser miss:** "Add this utterance and expected result to corpus.json as a failing test: `<utterance>` → `<expected>`. Then fix the parser without breaking other cases. Print the before/after pass rate."

**UI polish:** "Compare the implemented screen against section X of 02_UI_UX_DESIGN_PROMPT.md. List every deviation (tokens, spacing, motion, copy, states). Fix them all."

**Wow upgrade:** "Implement the Wow details list in 02 section 11 that are not yet built, in order of visual impact, keeping the 60 fps and reduced-motion rules."

**Review:** "Act as a hostile reviewer. Find places where a lock could happen without confirmation, where money math could use floats, where audio could be persisted, and where copy overclaims legal force. Fix and add tests."
