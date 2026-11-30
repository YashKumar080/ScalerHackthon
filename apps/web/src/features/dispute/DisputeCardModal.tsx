import { X, Check } from 'lucide-react';
import type { LockEntry } from '../../db/dexie';
import { getItemLabel } from '@priceboli/parser';
import { formatPaise } from '../../components/PriceDisplay';
import { useAppStore } from '../../stores/useAppStore';

interface DisputeCardModalProps {
  open: boolean;
  lock: LockEntry | null;
  billedPaise: number;
  sellerLang: 'en' | 'hi' | 'kn';
  onClose: () => void;
}

export function DisputeCardModal({
  open,
  lock,
  billedPaise,
  sellerLang,
  onClose,
}: DisputeCardModalProps) {
  const { setBillLine, recordDispute } = useAppStore();

  if (!open || !lock) return null;

  const itemName = getItemLabel(lock.item.canonical, sellerLang);
  const lockedStr = formatPaise(lock.totalPaise);
  const billedStr = formatPaise(billedPaise);
  const timeStr = new Date(lock.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const message =
    sellerLang === 'hi'
      ? `नमस्ते! आपने मुझे ${itemName} ₹${lockedStr} बताया था (${timeStr})। बिल में ₹${billedStr} है। क्या हम दोबारा देख सकते हैं?`
      : sellerLang === 'kn'
        ? `ನಮಸ್ಕಾರ! ನೀವು ನನಗೆ ${itemName} ₹${lockedStr} ಎಂದು ಹೇಳಿದ್ದಿರಿ (${timeStr}). ಬಿಲ್‌ನಲ್ಲಿ ₹${billedStr} ಇದೆ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಪರಿಶೀಲಿಸೋಣವೇ?`
        : `Namaste! You told me ${itemName} was ₹${lockedStr} at ${timeStr}. The bill shows ₹${billedStr}. Could we check together?`;

  const handleAgree = async () => {
    await setBillLine(lock.id, lock.totalPaise, 'TYPED');
    await recordDispute(lock.id, billedPaise, 'AGREED');
    onClose();
  };

  const handleKeep = async () => {
    await recordDispute(lock.id, billedPaise, 'KEPT_AS_BILLED');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/60 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-label="Polite check card"
        className="w-full max-w-[400px] bg-paper text-ink rounded-sheet border-2 border-marigold p-6 shadow-warm space-y-5"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-marigold-soft text-ink">
            Shopper&apos;s Record
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close card"
            className="min-w-[44px] min-h-[44px] rounded-full bg-paper-2 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xl font-semibold leading-snug">{message}</p>

        <div className="grid grid-cols-2 gap-3 rounded-card bg-paper-2 border border-line p-4 text-center">
          <div>
            <div className="text-xs text-ink-soft">What you were told</div>
            <div className="tabular-price text-3xl font-bold text-leaf">₹{lockedStr}</div>
          </div>
          <div>
            <div className="text-xs text-ink-soft">Billed</div>
            <div className="tabular-price text-3xl font-bold text-chili">₹{billedStr}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void handleKeep()}
            className="min-h-[56px] rounded-xl bg-paper-2 border border-line text-sm font-semibold"
          >
            Keep as billed
          </button>
          <button
            type="button"
            onClick={() => void handleAgree()}
            className="min-h-[56px] rounded-xl bg-leaf text-white font-bold inline-flex items-center justify-center gap-1.5"
          >
            <Check className="w-5 h-5" />
            Seller agrees
          </button>
        </div>
      </div>
    </div>
  );
}
