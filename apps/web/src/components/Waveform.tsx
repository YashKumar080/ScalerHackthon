import { motion } from 'framer-motion';

interface WaveformProps {
  active: boolean;
  isNoisy: boolean;
  noisyText: string;
}

const BARS = [0.4, 0.8, 1, 0.65, 0.9, 0.5, 0.75];

export function Waveform({ active, isNoisy, noisyText }: WaveformProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center justify-center gap-1.5 h-14 px-4 rounded-full bg-paper border border-line">
        <span className="tabular-price text-xl font-bold text-marigold mr-1">₹</span>
        {BARS.map((height, idx) => (
          <motion.span
            key={idx}
            animate={active ? { scaleY: [0.35, height, 0.45] } : { scaleY: 0.3 }}
            transition={{
              duration: 0.55,
              repeat: Infinity,
              delay: idx * 0.08,
              ease: 'easeInOut',
            }}
            className="w-1.5 h-9 rounded-full bg-leaf origin-center"
          />
        ))}
      </div>

      {isNoisy && (
        <div
          role="status"
          className="px-3 py-1 rounded-full bg-turmeric/20 border border-turmeric text-xs font-semibold text-ink"
        >
          {noisyText}
        </div>
      )}
    </div>
  );
}
