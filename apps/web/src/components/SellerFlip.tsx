import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import type { ParseResult } from '@priceboli/parser';
import { getItemLabel } from '@priceboli/parser';
import { formatPaise } from './PriceDisplay';

interface SellerFlipProps {
  parse: ParseResult;
  sellerLang: 'en' | 'hi' | 'kn';
  onConfirm: () => void;
  onDeny: () => void;
  onExitFlip: () => void;
}

const SELLER_COPY: Record<'en' | 'hi' | 'kn', { confirm: string; deny: string; note: string }> = {
  en: {
    confirm: 'YES · SAHI',
    deny: 'NO · GALAT',
    note: 'Shopper is confirming your price. Thank you!',
  },
  hi: {
    confirm: 'हाँ · सही है',
    deny: 'नहीं · गलत',
    note: 'ग्राहक आपका दाम कन्फर्म कर रहे हैं। धन्यवाद!',
  },
  kn: {
    confirm: 'ಹೌದು · ಸರಿ',
    deny: 'ಇಲ್ಲ · ತಪ್ಪು',
    note: 'ಗ್ರಾಹಕರು ನಿಮ್ಮ ಬೆಲೆಯನ್ನು ಖಚಿತಪಡಿಸುತ್ತಿದ್ದಾರೆ. ಧನ್ಯವಾದಗಳು!',
  },
};

export function SellerFlip({ parse, sellerLang, onConfirm, onDeny, onExitFlip }: SellerFlipProps) {
  const copy = SELLER_COPY[sellerLang];
  const itemLabel = parse.item ? getItemLabel(parse.item.canonical, sellerLang) : 'Item';
  const paise = parse.derived?.totalPricePaise ?? parse.price?.paise ?? 0;
  const unitPaise = parse.derived?.unitPricePaise ?? paise;
  const unit = parse.derived?.unit ?? parse.quantity?.unit ?? 'kg';

  return (
    <motion.div
      initial={{ rotateY: 180, opacity: 0.5 }}
      animate={{ rotateY: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 bg-[#FFF8EC] text-[#1B1A17] flex flex-col justify-between p-6"
      role="dialog"
      aria-label="Seller confirmation screen"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#1B1A17] text-[#FFF8EC]">
          Seller View
        </span>
        <button
          type="button"
          onClick={onExitFlip}
          aria-label="Flip back to shopper"
          className="min-w-[56px] min-h-[56px] rounded-full border-2 border-[#1B1A17] flex items-center justify-center"
        >
          <RotateCcw className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
        <div className="font-display text-3xl font-bold">{itemLabel}</div>
        {parse.quantity && (
          <div className="text-2xl font-semibold">
            {parse.quantity.value} {parse.quantity.unit}
          </div>
        )}
        <div className="tabular-price text-[88px] leading-none font-bold tracking-tight">
          ₹{formatPaise(paise)}
        </div>
        <div className="text-xl font-semibold">
          (₹{formatPaise(unitPaise)} / {unit})
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-center text-sm font-semibold">{copy.note}</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onDeny}
            className="min-h-[76px] rounded-card bg-[#D6402E] text-white font-display text-2xl font-bold active:scale-95"
          >
            ✖ {copy.deny}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[76px] rounded-card bg-[#0B7A4B] text-white font-display text-2xl font-bold active:scale-95"
          >
            ✔ {copy.confirm}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
