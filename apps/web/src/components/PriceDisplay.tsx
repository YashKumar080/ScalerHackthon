import { motion } from 'framer-motion';

interface PriceDisplayProps {
  paise: number;
  className?: string;
}

export function formatPaise(paise: number): string {
  const rupees = paise / 100;
  return Number.isInteger(rupees) ? String(rupees) : rupees.toFixed(2).replace(/\.00$/, '');
}

export function PriceDisplay({ paise, className = 'text-4xl font-bold' }: PriceDisplayProps) {
  const formatted = formatPaise(paise);
  return (
    <motion.span
      key={formatted}
      initial={{ y: 8, opacity: 0.4 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.28 }}
      className={`tabular-price inline-flex items-baseline gap-0.5 ${className}`}
    >
      <span className="font-bold">₹</span>
      <span>{formatted}</span>
    </motion.span>
  );
}
