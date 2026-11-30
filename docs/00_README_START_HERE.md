# PriceBoli — Build Pack for the AI Coder

**Problem statement:** _PriceBoli: Verified Voice Price Lock for Everyday Shopping — a voice-first price assistant that confirms the seller's price before locking it into the basket._

**Tagline:** _Say it. Hear it. Lock it._ (Hindi: _Boli lagao, price lock karo._)

## What is in this pack

| File                               | Purpose                                                                                                                 | Give it to                     |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `01_PRD.md`                        | Full product requirements: problem, personas, features (with IDs and acceptance criteria), metrics, risks, ethics       | Everyone (the source of truth) |
| `02_UI_UX_DESIGN_PROMPT.md`        | Design system, every screen, motion, microcopy, accessibility + a condensed one-shot prompt for v0 / Lovable / Figma AI | UI coder or design AI          |
| `03_TECH_ARCHITECTURE_AND_DATA.md` | Stack, architecture, voice pipeline, parser spec, state machine, data models, APIs, seed data                           | Engineer AI                    |
| `04_AI_CODER_MASTER_PROMPT.md`     | Copy-paste, phase-by-phase build prompts with acceptance gates                                                          | Engineer AI (main driver)      |
| `05_TEST_CORPUS_AND_QA.md`         | Voice utterance test corpus with expected parses + QA checklist                                                         | Engineer AI / QA               |
| `06_DEMO_PITCH_AND_JUDGING.md`     | 3-minute demo script, pitch, judge Q&A, scoring map                                                                     | You (the presenter)            |

## How to use it (recommended order)

1. Paste `01_PRD.md` + `03_TECH_ARCHITECTURE_AND_DATA.md` into the AI coder as **context**.
2. Paste the **Phase 0** prompt from `04_AI_CODER_MASTER_PROMPT.md`. Wait for the checkpoint, then feed the next phase.
3. When the coder reaches the UI phases, also attach `02_UI_UX_DESIGN_PROMPT.md`.
4. Run `05_TEST_CORPUS_AND_QA.md` against the parser before building more UI. The parser is the heart of the product.
5. Rehearse with `06_DEMO_PITCH_AND_JUDGING.md`. Demo Mode (F-11) means the live demo can never fail because of a noisy room.

## The idea in 30 seconds

Today a shopper hears "forty" at a vegetable stall, forgets it, and is charged "fifty" at the counter. PriceBoli listens to the quote, **speaks it back out loud to the seller in the seller's language**, and only after the seller says "haan / sahi / houdu" (or taps a giant button on a flipped screen) does the price become a **Price Lock** in the basket. At billing, **Bill Guard** compares what is charged against what was locked and, if there is a difference, produces a polite dispute card in the seller's language.

**Honest framing (important for judges):** a Price Lock is _verified memory and evidence_, not a legal contract. It gives shoppers confidence and a polite way to ask "but you said forty?".

## Differentiators (why this wins)

1. **No Silent Locks:** nothing is saved until the seller's price has been read back and confirmed. This is the whole trust model.
2. **Confusable Pair Guard:** catches the classic Indian number mix-ups (15 vs 50, 16 vs 60, 17 vs 70, Kannada 20 vs 70) before they cost money.
3. **Seller Flip Screen:** a face-the-seller screen that makes the confirmation consensual, visible, and language-bridging.
4. **Bill Guard + Dispute Card:** closes the loop at checkout, where the money is actually lost.
5. **Works for people the market ignores:** elderly, low-literacy, visually impaired, and migrants who do not speak the local language (e.g., a Hindi speaker shopping in Bengaluru among Kannada-speaking sellers).
6. **Privacy-first:** audio is not stored by default; only transcript + hash are kept.
