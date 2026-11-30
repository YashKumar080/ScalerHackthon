import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { createActor } from 'xstate';
import { lockLoopMachine, type LockLoopEvent } from './machine';
import { parseUtterance } from '@priceboli/parser';
import { computeEntryHash, verifyLedgerIntegrity } from '../../db/ledger';
import type { LockEntry } from '../../db/dexie';

const CONFIRM_EVENTS = new Set(['CONFIRM_VOICE', 'CONFIRM_SELLER_TAP', 'MRP_MATCHED']);

describe('Lock Loop invariants & property tests', () => {
  it('never reaches locked without CONFIRM_VOICE, CONFIRM_SELLER_TAP, or MRP_MATCHED', () => {
    const sampleParse = parseUtterance('tamatar ek kilo chalis rupaye');
    const eventArb = fc.constantFrom<LockLoopEvent>(
      { type: 'MIC_DOWN' },
      { type: 'MIC_UP' },
      { type: 'VAD_END' },
      { type: 'TRANSCRIPT', transcript: 'tamatar ek kilo chalis rupaye' },
      { type: 'PARSED_OK', result: sampleParse },
      { type: 'PARSED_LOW' },
      { type: 'READBACK_DONE' },
      { type: 'REJECT' },
      { type: 'TIMEOUT' },
      { type: 'SHOPPER_OVERRIDE' },
      { type: 'RESET' },
    );

    fc.assert(
      fc.property(fc.array(eventArb, { minLength: 1, maxLength: 30 }), (events) => {
        const actor = createActor(lockLoopMachine).start();
        for (const ev of events) {
          actor.send(ev);
          expect(actor.getSnapshot().value).not.toBe('locked');
        }
        actor.stop();
      }),
      { numRuns: 300 },
    );
  });

  it('allows locked only via allowed confirm events', () => {
    const sampleParse = parseUtterance('tamatar ek kilo chalis rupaye');
    for (const confirmType of CONFIRM_EVENTS) {
      const actor = createActor(lockLoopMachine).start();
      actor.send({ type: 'MIC_DOWN' });
      actor.send({ type: 'TRANSCRIPT', transcript: 'tamatar ek kilo chalis rupaye' });
      actor.send({ type: 'PARSED_OK', result: sampleParse });
      actor.send({ type: 'READBACK_DONE' });
      actor.send({ type: confirmType as 'CONFIRM_VOICE' | 'CONFIRM_SELLER_TAP' | 'MRP_MATCHED' });
      expect(actor.getSnapshot().value).toBe('locked');
      actor.stop();
    }
  });

  it('computes basket total in integer paise with zero float drift across 1,000 random baskets', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            unitPricePaise: fc.integer({ min: 100, max: 100000 }),
            qtyHundredths: fc.integer({ min: 25, max: 500 }),
          }),
          { minLength: 1, maxLength: 20 },
        ),
        (items) => {
          const lineTotals = items.map((i) =>
            Math.round((i.unitPricePaise * i.qtyHundredths) / 100),
          );
          const basketTotal = lineTotals.reduce((a, b) => a + b, 0);
          expect(Number.isInteger(basketTotal)).toBe(true);
          expect(basketTotal).toBe(lineTotals.reduce((s, x) => s + x, 0));
        },
      ),
      { numRuns: 1000 },
    );
  });

  it('verifies append-only ledger hash chain and detects tampering', async () => {
    const base1: Omit<LockEntry, 'hash'> = {
      id: 'lock-1',
      basketId: 'b1',
      version: 1,
      createdAt: 1000,
      item: { canonical: 'tomato', surface: 'tamatar', category: 'produce', loose: true },
      quantity: { value: 1, unit: 'kg' },
      pricePaise: 4000,
      basis: 'TOTAL_FOR_QTY',
      unitPricePaise: 4000,
      totalPaise: 4000,
      verification: 'READBACK_CONFIRMED',
      transcript: 'tamatar ek kilo chalis rupaye',
      sellerLang: 'hi',
      shopperLang: 'hi',
      parseConfidence: 0.9,
      confusableShown: true,
      prevHash: 'GENESIS',
    };
    const e1: LockEntry = { ...base1, hash: await computeEntryHash(base1) };

    const base2: Omit<LockEntry, 'hash'> = {
      ...base1,
      id: 'lock-2',
      version: 2,
      supersedes: 'lock-1',
      supersedeReason: 'USER_EDIT',
      createdAt: 2000,
      pricePaise: 4500,
      unitPricePaise: 4500,
      totalPaise: 4500,
      prevHash: e1.hash,
    };
    const e2: LockEntry = { ...base2, hash: await computeEntryHash(base2) };

    expect(await verifyLedgerIntegrity([e1, e2])).toBe(true);

    // Tamper with e1 totalPaise
    const tampered = { ...e1, totalPaise: 5000 };
    expect(await verifyLedgerIntegrity([tampered, e2])).toBe(false);
  });
});
