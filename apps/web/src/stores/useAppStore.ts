import { create } from 'zustand';
import {
  db,
  type BillLine,
  type BoliListItem,
  type DisputeRecord,
  type LockEntry,
  type Shop,
  type VerificationLevel,
} from '../db/dexie';
import { computeEntryHash, getActiveLocks, verifyLedgerIntegrity } from '../db/ledger';
import fairPriceSeed from '../db/fairprice.seed.json';
import type { ParseResult } from '@priceboli/parser';
import type { AdapterName } from '../features/voice';
import type { NegotiationStep } from '../features/lockloop/machine';

export interface AppSettings {
  appLang: 'en' | 'hi' | 'kn';
  shopperLang: 'en' | 'hi' | 'kn';
  sellerLang: 'en' | 'hi' | 'kn';
  voiceSpeed: number;
  audioRetention: 'off' | '24h';
  haptics: boolean;
  sound: boolean;
  theme: 'light' | 'dark';
  eyesFree: boolean;
  adapter: AdapterName;
  roundingTolerance: boolean;
  onboarded: boolean;
}

export interface FairPriceBand {
  unit: string;
  p10: number;
  p50: number;
  p90: number;
}

export type FairRating = 'Great' | 'Fair' | 'High' | 'Very high';

export function evaluateFairPrice(
  canonical: string,
  unitPricePaise: number,
): {
  rating: FairRating;
  band: FairPriceBand;
  diffRupees: number;
  suggestedCounterRupees: number;
} | null {
  const items = fairPriceSeed.items as Record<string, FairPriceBand>;
  const band = items[canonical];
  if (!band) return null;
  const unitRupees = unitPricePaise / 100;
  const p25 = (band.p10 + band.p50) / 2;
  const p75 = (band.p50 + band.p90) / 2;

  let rating: FairRating = 'Fair';
  if (unitRupees < p25) rating = 'Great';
  else if (unitRupees <= p75) rating = 'Fair';
  else if (unitRupees <= band.p90) rating = 'High';
  else rating = 'Very high';

  const diffRupees = Math.round(unitRupees - band.p50);
  const rawCounter = Math.max(p25, 0.9 * unitRupees);
  const suggestedCounterRupees =
    unitRupees > 100 ? Math.round(rawCounter / 5) * 5 : Math.round(rawCounter);

  return { rating, band, diffRupees, suggestedCounterRupees };
}

interface AppState {
  basketId: string;
  shopName: string;
  budgetPaise: number;
  allLocks: LockEntry[];
  billLines: BillLine[];
  boliList: BoliListItem[];
  disputes: DisputeRecord[];
  shops: Shop[];
  recordIntact: boolean;
  settings: AppSettings;
  hydrated: boolean;

  hydrate: () => Promise<void>;
  setShopName: (name: string) => void;
  setBudgetPaise: (paise: number) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  appendLock: (params: {
    parse: ParseResult;
    verification: VerificationLevel;
    negotiation?: NegotiationStep[];
    supersedes?: string;
    supersedeReason?: LockEntry['supersedeReason'];
  }) => Promise<LockEntry>;
  editLockQuantity: (lockId: string, newQtyValue: number) => Promise<void>;
  removeLock: (lockId: string) => Promise<void>;
  setBillLine: (lockId: string, billedPaise: number, source?: BillLine['source']) => Promise<void>;
  addBoliItem: (text: string, canonical?: string) => Promise<void>;
  toggleBoliItem: (id: string) => Promise<void>;
  recordDispute: (
    lockId: string,
    billedPaise: number,
    outcome?: DisputeRecord['outcome'],
  ) => Promise<void>;
  deleteEverything: () => Promise<void>;
}

const DEFAULT_SETTINGS: AppSettings = {
  appLang: 'en',
  shopperLang: 'hi',
  sellerLang: 'hi',
  voiceSpeed: 0.9,
  audioRetention: 'off',
  haptics: true,
  sound: true,
  theme: 'light',
  eyesFree: false,
  adapter: 'web-speech',
  roundingTolerance: true,
  onboarded: false,
};

function loadSavedSettings(): AppSettings {
  if (typeof localStorage === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem('priceboli_settings');
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  basketId: 'basket-today',
  shopName: 'Ramu ka thela',
  budgetPaise: 60000,
  allLocks: [],
  billLines: [],
  boliList: [],
  disputes: [],
  shops: [{ id: 'shop-ramu', name: 'Ramu ka thela', type: 'thela', createdAt: Date.now() }],
  recordIntact: true,
  settings: loadSavedSettings(),
  hydrated: false,

  hydrate: async () => {
    try {
      const [locks, billLines, boliList, disputes, shops] = await Promise.all([
        db.locks.orderBy('createdAt').toArray(),
        db.billLines.toArray(),
        db.boliList.orderBy('createdAt').toArray(),
        db.disputes.toArray(),
        db.shops.toArray(),
      ]);
      const intact = locks.length > 0 ? await verifyLedgerIntegrity(locks) : true;
      set({
        allLocks: locks,
        billLines,
        boliList,
        disputes,
        shops: shops.length > 0 ? shops : get().shops,
        recordIntact: intact,
        hydrated: true,
      });
    } catch {
      set({ hydrated: true });
    }
  },

  setShopName: (shopName) => set({ shopName }),
  setBudgetPaise: (budgetPaise) => set({ budgetPaise }),

  updateSettings: (patch) => {
    const next = { ...get().settings, ...patch };
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('priceboli_settings', JSON.stringify(next));
    }
    set({ settings: next });
  },

  appendLock: async ({ parse, verification, negotiation, supersedes, supersedeReason }) => {
    const state = get();
    const sorted = [...state.allLocks].sort((a, b) => a.createdAt - b.createdAt);
    const prevHash = sorted.length > 0 ? sorted[sorted.length - 1]!.hash : 'GENESIS';
    const prevEntry = supersedes ? state.allLocks.find((l) => l.id === supersedes) : undefined;

    const unitPricePaise = parse.derived?.unitPricePaise ?? parse.price?.paise ?? 0;
    const totalPaise = parse.derived?.totalPricePaise ?? parse.price?.paise ?? 0;
    const baseEntry: Omit<LockEntry, 'hash'> = {
      id: `lock-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      basketId: state.basketId,
      shopId: state.shopName,
      version: prevEntry ? prevEntry.version + 1 : 1,
      supersedes,
      supersedeReason,
      createdAt: Date.now(),
      item: {
        canonical: parse.item?.canonical ?? 'item',
        surface: parse.item?.surface ?? 'item',
        category: parse.item?.category ?? 'other',
        loose: parse.item?.loose ?? true,
      },
      quantity: {
        value: parse.quantity?.value ?? 1,
        unit: parse.quantity?.unit ?? parse.derived?.unit ?? 'kg',
      },
      pricePaise: parse.price?.paise ?? totalPaise,
      basis: parse.price?.basis ?? 'ASSUMED_PER_UNIT',
      unitPricePaise,
      totalPaise,
      verification,
      transcript: parse.rawTranscript,
      sellerLang: state.settings.sellerLang,
      shopperLang: state.settings.shopperLang,
      parseConfidence: parse.confidence.overall,
      confusableShown: Boolean(parse.confusable),
      negotiation,
      prevHash,
    };

    const hash = await computeEntryHash(baseEntry);
    const entry: LockEntry = { ...baseEntry, hash };

    try {
      await db.locks.add(entry);
    } catch {
      // Allow in-memory operation if IndexedDB is unavailable
    }

    // Auto-tick matching Boli List item
    const matchingBoli = state.boliList.find(
      (b) =>
        !b.checked &&
        (b.canonical === entry.item.canonical ||
          b.text.toLowerCase().includes(entry.item.canonical.toLowerCase())),
    );
    if (matchingBoli) {
      const updated = { ...matchingBoli, checked: true, lockId: entry.id };
      try {
        await db.boliList.put(updated);
      } catch {
        // ignore
      }
      set((s) => ({
        boliList: s.boliList.map((b) => (b.id === matchingBoli.id ? updated : b)),
      }));
    }

    const nextLocks = [...state.allLocks, entry];
    const intact = await verifyLedgerIntegrity(nextLocks);
    set({ allLocks: nextLocks, recordIntact: intact });
    return entry;
  },

  editLockQuantity: async (lockId, newQtyValue) => {
    const state = get();
    const existing = state.allLocks.find((l) => l.id === lockId);
    if (!existing || newQtyValue <= 0) return;

    const sorted = [...state.allLocks].sort((a, b) => a.createdAt - b.createdAt);
    const prevHash = sorted.length > 0 ? sorted[sorted.length - 1]!.hash : 'GENESIS';
    const newTotalPaise = Math.round(existing.unitPricePaise * newQtyValue);

    const baseEntry: Omit<LockEntry, 'hash'> = {
      ...existing,
      id: `lock-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      version: existing.version + 1,
      supersedes: existing.id,
      supersedeReason: 'USER_EDIT',
      createdAt: Date.now(),
      quantity: { ...existing.quantity, value: newQtyValue },
      totalPaise: newTotalPaise,
      prevHash,
    };
    const hash = await computeEntryHash(baseEntry);
    const entry: LockEntry = { ...baseEntry, hash };
    try {
      await db.locks.add(entry);
    } catch {
      // ignore
    }
    const nextLocks = [...state.allLocks, entry];
    set({ allLocks: nextLocks, recordIntact: await verifyLedgerIntegrity(nextLocks) });
  },

  removeLock: async (lockId) => {
    const state = get();
    const existing = state.allLocks.find((l) => l.id === lockId);
    if (!existing) return;
    const sorted = [...state.allLocks].sort((a, b) => a.createdAt - b.createdAt);
    const prevHash = sorted.length > 0 ? sorted[sorted.length - 1]!.hash : 'GENESIS';
    const baseEntry: Omit<LockEntry, 'hash'> = {
      ...existing,
      id: `lock-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      version: existing.version + 1,
      supersedes: existing.id,
      supersedeReason: 'DELETED',
      createdAt: Date.now(),
      totalPaise: 0,
      prevHash,
    };
    const hash = await computeEntryHash(baseEntry);
    const entry: LockEntry = { ...baseEntry, hash };
    try {
      await db.locks.add(entry);
    } catch {
      // ignore
    }
    const nextLocks = [...state.allLocks, entry];
    set({ allLocks: nextLocks, recordIntact: await verifyLedgerIntegrity(nextLocks) });
  },

  setBillLine: async (lockId, billedPaise, source = 'TYPED') => {
    const state = get();
    const existing = state.billLines.find((b) => b.lockId === lockId);
    const line: BillLine = {
      id: existing?.id ?? `bill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      basketId: state.basketId,
      lockId,
      billedPaise,
      source,
      at: Date.now(),
    };
    try {
      await db.billLines.put(line);
    } catch {
      // ignore
    }
    set((s) => ({
      billLines: existing
        ? s.billLines.map((b) => (b.lockId === lockId ? line : b))
        : [...s.billLines, line],
    }));
  },

  addBoliItem: async (text, canonical) => {
    const item: BoliListItem = {
      id: `boli-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: text.trim(),
      canonical,
      checked: false,
      createdAt: Date.now(),
    };
    try {
      await db.boliList.add(item);
    } catch {
      // ignore
    }
    set((s) => ({ boliList: [...s.boliList, item] }));
  },

  toggleBoliItem: async (id) => {
    const item = get().boliList.find((b) => b.id === id);
    if (!item) return;
    const updated = { ...item, checked: !item.checked };
    try {
      await db.boliList.put(updated);
    } catch {
      // ignore
    }
    set((s) => ({ boliList: s.boliList.map((b) => (b.id === id ? updated : b)) }));
  },

  recordDispute: async (lockId, billedPaise, outcome) => {
    const rec: DisputeRecord = {
      id: `disp-${Date.now()}`,
      lockId,
      billedPaise,
      lang: get().settings.sellerLang,
      createdAt: Date.now(),
      outcome,
    };
    try {
      await db.disputes.add(rec);
    } catch {
      // ignore
    }
    set((s) => ({ disputes: [...s.disputes, rec] }));
  },

  deleteEverything: async () => {
    try {
      await Promise.all([
        db.baskets.clear(),
        db.locks.clear(),
        db.billLines.clear(),
        db.shops.clear(),
        db.boliList.clear(),
        db.disputes.clear(),
      ]);
      if (typeof caches !== 'undefined') {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('priceboli_settings');
      }
    } catch {
      // ignore
    }
    set({
      allLocks: [],
      billLines: [],
      boliList: [],
      disputes: [],
      recordIntact: true,
      settings: DEFAULT_SETTINGS,
    });
  },
}));

export function selectActiveLocks(allLocks: LockEntry[]): LockEntry[] {
  return getActiveLocks(allLocks);
}

export function selectBasketTotalPaise(allLocks: LockEntry[]): number {
  return getActiveLocks(allLocks).reduce((acc, l) => acc + l.totalPaise, 0);
}
