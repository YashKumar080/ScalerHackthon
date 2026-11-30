import { useEffect } from 'react';
import { Mic, Square } from 'lucide-react';
import { motion } from 'framer-motion';

interface MicButtonProps {
  listening: boolean;
  label: string;
  onStart: () => void;
  onStop: () => void;
}

export function MicButton({ listening, label, onStart, onStop }: MicButtonProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        !e.repeat &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        if (!listening) onStart();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        if (listening) onStop();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [listening, onStart, onStop]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex items-center justify-center">
        <motion.div
          aria-hidden="true"
          animate={
            listening
              ? { scale: [1, 1.24, 1], opacity: [0.55, 0.2, 0.55] }
              : { scale: [1, 1.1, 1], opacity: [0.35, 0.15, 0.35] }
          }
          transition={{ duration: listening ? 0.9 : 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute w-28 h-28 rounded-full bg-marigold"
        />
        <button
          type="button"
          onPointerDown={() => {
            if (!listening) onStart();
          }}
          onPointerUp={() => {
            if (listening) onStop();
          }}
          onClick={() => {
            // Accessibility / keyboard / click toggle fallback
            if (listening) onStop();
          }}
          aria-label={label}
          aria-pressed={listening}
          className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center shadow-warm transition-transform active:scale-95 ${
            listening ? 'bg-chili text-white' : 'bg-marigold text-leaf-deep'
          }`}
        >
          {listening ? <Square className="w-9 h-9 fill-current" /> : <Mic className="w-10 h-10" />}
        </button>
      </div>
      <span className="text-sm font-medium text-ink-soft">{label}</span>
    </div>
  );
}
