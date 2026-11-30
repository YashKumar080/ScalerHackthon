import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAppStore, selectActiveLocks } from '../../stores/useAppStore';
import { formatPaise } from '../../components/PriceDisplay';
import { getItemLabel } from '@priceboli/parser';
import { DisputeCardModal } from '../dispute/DisputeCardModal';
import type { LockEntry } from '../../db/dexie';

export function BillGuardView() {
  const { allLocks, billLines, setBillLine, settings, shopName } = useAppStore();
  const activeLocks = selectActiveLocks(allLocks);
  const [upiVpa, setUpiVpa] = useState('');
  const [disputeTarget, setDisputeTarget] = useState<{
    lock: LockEntry;
    billedPaise: number;
  } | null>(null);

  const lockedTotalPaise = activeLocks.reduce((acc, l) => acc + l.totalPaise, 0);
  const billedTotalPaise = activeLocks.reduce((acc, l) => {
    const line = billLines.find((b) => b.lockId === l.id);
    return acc + (line ? line.billedPaise : l.totalPaise);
  }, 0);

  const totalDiffPaise = billedTotalPaise - lockedTotalPaise;
  const upiAmount = (lockedTotalPaise / 100).toFixed(2);
  const upiHref = `upi://pay?pa=${encodeURIComponent(upiVpa || 'seller@upi')}&pn=${encodeURIComponent(
    shopName,
  )}&am=${upiAmount}&cu=INR&tn=${encodeURIComponent('PriceBoli verified basket')}`;

  return (
    <section aria-label="Bill Guard" className="space-y-4">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-bold">Bill Guard</h2>
        <p className="text-sm text-ink-soft">
          Enter what the seller is billing to spot any difference from your locked prices.
        </p>
      </div>

      {activeLocks.length === 0 ? (
        <div className="rounded-card bg-paper-2 border border-dashed border-line p-6 text-center text-sm text-ink-soft">
          Lock at least one item in Bazaar before checking your bill.
        </div>
      ) : (
        <div className="space-y-2.5">
          {activeLocks.map((lock) => {
            const line = billLines.find((b) => b.lockId === lock.id);
            const billedPaise = line?.billedPaise ?? lock.totalPaise;
            const diffPaise = billedPaise - lock.totalPaise;
            const withinRounding = settings.roundingTolerance && Math.abs(diffPaise) <= 100;
            const isOvercharge = diffPaise > 0 && !withinRounding;

            return (
              <motion.div
                key={lock.id}
                animate={isOvercharge ? { x: [0, -2, 2, -2, 0] } : undefined}
                transition={{ duration: 0.3 }}
                className={`rounded-card bg-paper-2 border p-4 space-y-2 ${
                  isOvercharge ? 'border-chili' : 'border-line'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-display text-lg font-bold">
                      {getItemLabel(lock.item.canonical, settings.appLang)}
                    </div>
                    <div className="text-xs text-ink-soft">
                      Locked: ₹{formatPaise(lock.totalPaise)} ({lock.quantity.value}{' '}
                      {lock.quantity.unit})
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-xs text-ink-soft" htmlFor={`bill-${lock.id}`}>
                      Billed ₹
                    </label>
                    <input
                      id={`bill-${lock.id}`}
                      type="number"
                      step="0.5"
                      min="0"
                      value={billedPaise / 100}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isNaN(val) && val >= 0) {
                          void setBillLine(lock.id, Math.round(val * 100), 'TYPED');
                        }
                      }}
                      className="w-24 min-h-[44px] px-2.5 rounded-xl bg-paper border border-line tabular-price text-right font-bold"
                    />
                  </div>
                </div>

                {isOvercharge ? (
                  <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-chili">
                      <AlertTriangle className="w-4 h-4" />▲ ₹{formatPaise(diffPaise)} more than
                      locked
                    </span>
                    <button
                      type="button"
                      onClick={() => setDisputeTarget({ lock, billedPaise })}
                      className="min-h-[40px] px-3 rounded-lg bg-chili text-white font-bold"
                    >
                      Show seller
                    </button>
                  </div>
                ) : diffPaise < 0 ? (
                  <div className="text-xs text-ink-soft">
                    ₹{formatPaise(Math.abs(diffPaise))} below locked quote
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-leaf">
                    <CheckCircle2 className="w-4 h-4" />
                    Matches locked price
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      <div className="rounded-card bg-paper-2 border border-line p-4 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-ink-soft">Locked total</span>
          <span className="tabular-price font-bold text-lg">₹{formatPaise(lockedTotalPaise)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-ink-soft">Billed total</span>
          <span
            className={`tabular-price font-bold text-lg ${
              totalDiffPaise > 100 ? 'text-chili' : 'text-leaf'
            }`}
          >
            ₹{formatPaise(billedTotalPaise)}
          </span>
        </div>

        <div className="pt-2 border-t border-dashed border-line space-y-2">
          <input
            type="text"
            value={upiVpa}
            onChange={(e) => setUpiVpa(e.target.value)}
            placeholder="Seller UPI ID (optional, e.g. ramu@upi)"
            aria-label="Seller UPI ID"
            className="w-full min-h-[48px] px-3 rounded-xl bg-paper border border-line text-sm"
          />
          <a
            href={upiHref}
            className="w-full min-h-[56px] rounded-card bg-leaf text-white font-display text-lg font-bold flex items-center justify-center gap-2"
          >
            <span>Pay locked ₹{formatPaise(lockedTotalPaise)} via UPI</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      <DisputeCardModal
        open={disputeTarget !== null}
        lock={disputeTarget?.lock ?? null}
        billedPaise={disputeTarget?.billedPaise ?? 0}
        sellerLang={settings.sellerLang}
        onClose={() => setDisputeTarget(null)}
      />
    </section>
  );
}
