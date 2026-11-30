import type { LockEntry } from './dexie';

export async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder().encode(input);
    const buf = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback for non-secure test environments
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function canonicalEntryPayload(entry: Omit<LockEntry, 'hash'>): string {
  return JSON.stringify({
    id: entry.id,
    basketId: entry.basketId,
    version: entry.version,
    supersedes: entry.supersedes ?? null,
    createdAt: entry.createdAt,
    item: entry.item,
    quantity: entry.quantity,
    pricePaise: entry.pricePaise,
    basis: entry.basis,
    unitPricePaise: entry.unitPricePaise,
    totalPaise: entry.totalPaise,
    verification: entry.verification,
    prevHash: entry.prevHash,
  });
}

export async function computeEntryHash(entry: Omit<LockEntry, 'hash'>): Promise<string> {
  return sha256Hex(canonicalEntryPayload(entry));
}

export async function verifyLedgerIntegrity(entries: LockEntry[]): Promise<boolean> {
  const sorted = [...entries].sort((a, b) => a.createdAt - b.createdAt);
  let expectedPrev = 'GENESIS';
  for (const entry of sorted) {
    if (entry.prevHash !== expectedPrev) return false;
    const { hash, ...rest } = entry;
    const recomputed = await computeEntryHash(rest);
    if (recomputed !== hash) return false;
    expectedPrev = hash;
  }
  return true;
}

export function getActiveLocks(entries: LockEntry[]): LockEntry[] {
  const supersededIds = new Set<string>();
  for (const e of entries) {
    if (e.supersedes) supersededIds.add(e.supersedes);
  }
  return entries.filter((e) => !supersededIds.has(e.id) && e.supersedeReason !== 'DELETED');
}
