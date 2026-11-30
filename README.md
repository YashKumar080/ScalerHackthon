# PriceBoli — Say it. Hear it. Lock it.

> **Boli lagao, price lock karo.** A voice-first price assistant that confirms the seller's price out loud before locking it into your basket.

## How the Lock Loop Works

```
CAPTURE  ->  UNDERSTAND  ->  VERIFY (read-back)  ->  LOCK  ->  BASKET  ->  BILL GUARD  ->  PAY
```

1. **No Silent Locks:** Nothing is saved until the seller hears the read-back in their language and confirms (`READBACK_CONFIRMED`, `SELLER_TAPPED`, or `MRP_MATCHED`).
2. **Confusable Pair Guard:** Catches Indian number mix-ups (15 vs 50, 14 vs 40, 17 vs 70, Kannada 20 vs 70) and shows a contrasting chip.
3. **Seller Flip Screen:** Full-screen high-contrast seller view with 96 px numerals and giant confirm/deny buttons.
4. **Bill Guard + Polite Dispute Card:** Compares billed amounts against locked records and generates a respectful card in the seller's language.

## Quick Start

```powershell
pnpm install
pnpm dev        # Starts web (http://localhost:5173) and server (http://127.0.0.1:8787)
```

- **Demo Mode:** Open `http://localhost:5173/?demo=1` to run all 5 scripted scenarios without a microphone.
- **Dev Diagnostics:** Append `&dev=1` to inspect XState machine state, active adapter, and `explain[]` parse trace.

## Scripts

```powershell
pnpm test       # Run parser corpus (50 tests) + Lock Loop & ledger property tests
pnpm typecheck  # Strict TypeScript check across all workspaces
pnpm lint       # ESLint check
pnpm build      # Production build + PWA service worker
```

## Architecture

- `packages/parser` (`@priceboli/parser`): Zero-dependency TypeScript parser for Hindi, Kannada, English, and Hinglish numerals, fractions, units, basis rules, confusables, and read-back templates.
- `apps/web`: Vite + React 18 + TypeScript + Tailwind + Framer Motion + XState v5 + Zustand + Dexie (IndexedDB) + `vite-plugin-pwa`.
- `server`: Thin Fastify API (`/health`, `/asr`, `/tts`, `/translate`, `/parse-assist`, `/prices`, `/prices/obs`). Secrets (`ASR_API_KEY`, `TTS_API_KEY`, `LLM_API_KEY`) stay server-side.

## Privacy & Disclaimers

- **Privacy by default:** Raw audio is not stored; only transcripts and SHA-256 integrity hashes are kept locally in IndexedDB.
- **Honest framing:** A Price Lock is your personal record of what you were told — not a legally binding contract.
- **Sample data:** Fair Price bands in `fairprice.seed.json` are illustrative sample market bands for demonstration.
