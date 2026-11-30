import { motion } from 'framer-motion';
import { Barcode } from 'lucide-react';
import type { VerificationLevel } from '../db/dexie';

interface LockSealProps {
  level: VerificationLevel | 'PENDING';
  animate?: boolean;
  size?: 'sm' | 'md';
}

export function LockSeal({ level, animate = false, size = 'md' }: LockSealProps) {
  const dim = size === 'sm' ? 'w-9 h-9 text-base' : 'w-11 h-11 text-lg';

  if (level === 'PENDING') {
    return (
      <span
        aria-label="Pending confirmation"
        className={`${dim} rounded-full border-2 border-dashed border-ink-soft/50 flex items-center justify-center tabular-price text-ink-soft shrink-0`}
      >
        ₹
      </span>
    );
  }

  const isOverride = level === 'SHOPPER_OVERRIDE';
  const isSellerTapped = level === 'SELLER_TAPPED' || level === 'MRP_MATCHED';
  const ariaLabel = isOverride
    ? 'Price saved by shopper override, not confirmed by seller'
    : 'Price locked, confirmed by seller';

  return (
    <motion.div
      aria-label={ariaLabel}
      initial={animate ? { scale: 1.4, opacity: 0.6 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className={`relative ${dim} rounded-full flex items-center justify-center shrink-0 select-none ${
        isOverride
          ? 'bg-turmeric/20 border-2 border-turmeric text-turmeric'
          : isSellerTapped
            ? 'bg-leaf text-white ring-2 ring-marigold ring-offset-2 ring-offset-paper'
            : 'bg-leaf text-white border-2 border-marigold'
      }`}
    >
      <span className="tabular-price font-bold">₹</span>
      {level === 'MRP_MATCHED' && (
        <Barcode className="w-3 h-3 absolute -bottom-1 -right-1 bg-paper text-ink rounded p-0.5" />
      )}
    </motion.div>
  );
}
