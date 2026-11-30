import { useState } from 'react';
import { ShieldCheck, Store, Share2 } from 'lucide-react';
import { useAppStore, selectActiveLocks } from '../../stores/useAppStore';
import { formatPaise } from '../../components/PriceDisplay';
import { getItemLabel } from '@priceboli/parser';

export function DiaryView() {
  const { allLocks, disputes, recordIntact, shopName, settings } = useAppStore();
  const [tab, setTab] = useState<'today' | 'shops' | 'items'>('today');
  const [tearAnimate, setTearAnimate] = useState(false);

  const activeLocks = selectActiveLocks(allLocks);
  const totalPaise = activeLocks.reduce((acc, l) => acc + l.totalPaise, 0);

  // Group item price history for sparkline
  const itemHistory = new Map<string, number[]>();
  for (const l of activeLocks) {
    const arr = itemHistory.get(l.item.canonical) ?? [];
    arr.push(l.unitPricePaise);
    itemHistory.set(l.item.canonical, arr);
  }

  const handleShareReceipt = async () => {
    setTearAnimate(true);
    setTimeout(() => setTearAnimate(false), 900);
    const lines = activeLocks.map(
      (l) =>
        `${getItemLabel(l.item.canonical, settings.appLang)} (${l.quantity.value} ${l.quantity.unit}): ₹${formatPaise(l.totalPaise)}`,
    );
    const text = `PriceBoli Record — ${shopName}\n${lines.join('\n')}\nTotal: ₹${formatPaise(totalPaise)}`;
    if (navigator.share) {
      await navigator.share({ title: 'PriceBoli Receipt', text }).catch(() => undefined);
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(text).catch(() => undefined);
    }
  };

  return (
    <section aria-label="Diary and Price History" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-bold">Diary</h2>
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
            recordIntact ? 'bg-leaf/15 text-leaf' : 'bg-chili/15 text-chili'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          {recordIntact ? 'Record intact ✓' : 'Check record'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-paper-2 p-1 border border-line">
        {(['today', 'shops', 'items'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`min-h-[44px] rounded-lg text-sm font-semibold capitalize ${
              tab === t ? 'bg-leaf text-white' : 'text-ink-soft'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'today' && (
        <div
          className={`rounded-card bg-paper-2 border border-line p-4 space-y-3 transition-transform ${
            tearAnimate ? 'translate-y-1 scale-[0.98]' : ''
          }`}
        >
          <div className="flex items-center justify-between border-b border-dashed border-line pb-2">
            <div>
              <div className="font-display text-lg font-bold">{shopName}</div>
              <div className="text-xs text-ink-soft">{activeLocks.length} locked items</div>
            </div>
            <button
              type="button"
              onClick={() => void handleShareReceipt()}
              className="min-h-[44px] px-3 rounded-xl bg-leaf text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4" />
              Share receipt
            </button>
          </div>
          {activeLocks.length === 0 ? (
            <p className="text-sm text-ink-soft py-4 text-center">No locks recorded today yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {activeLocks.map((l) => (
                <li key={l.id} className="flex items-center justify-between">
                  <span>
                    {getItemLabel(l.item.canonical, settings.appLang)} ({l.quantity.value}{' '}
                    {l.quantity.unit})
                  </span>
                  <span className="tabular-price font-bold">₹{formatPaise(l.totalPaise)}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="pt-2 border-t border-dashed border-line flex items-center justify-between font-bold">
            <span>Total</span>
            <span className="tabular-price text-lg">₹{formatPaise(totalPaise)}</span>
          </div>
        </div>
      )}

      {tab === 'shops' && (
        <div className="rounded-card bg-paper-2 border border-line p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-display text-lg font-bold">
              <Store className="w-5 h-5 text-leaf" />
              {shopName}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-leaf/15 text-leaf text-xs font-bold">
              Shop Steady:{' '}
              {disputes.length === 0 ? '100%' : `${Math.max(50, 100 - disputes.length * 10)}%`}
            </span>
          </div>
          <p className="text-xs text-ink-soft">
            Consistency score reflects how often billed prices match locked quotes.
          </p>
        </div>
      )}

      {tab === 'items' && (
        <div className="space-y-2">
          {itemHistory.size === 0 ? (
            <div className="rounded-card bg-paper-2 border border-line p-4 text-sm text-ink-soft text-center">
              Lock items to see unit price trends over visits.
            </div>
          ) : (
            Array.from(itemHistory.entries()).map(([canonical, prices]) => {
              const latest = prices[prices.length - 1] ?? 0;
              return (
                <div
                  key={canonical}
                  className="rounded-card bg-paper-2 border border-line p-4 flex items-center justify-between"
                >
                  <div>
                    <div className="font-display font-bold">
                      {getItemLabel(canonical, settings.appLang)}
                    </div>
                    <div className="text-xs text-ink-soft">{prices.length} lock(s)</div>
                  </div>
                  <div className="tabular-price font-bold text-leaf">₹{formatPaise(latest)}</div>
                </div>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}
