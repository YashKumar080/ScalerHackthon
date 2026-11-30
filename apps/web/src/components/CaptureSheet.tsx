import { Waveform } from './Waveform';

interface CaptureSheetProps {
  open: boolean;
  partialTranscript: string;
  isNoisy: boolean;
  noisyText: string;
  onStop: () => void;
  onUseKeypad: () => void;
}

export function CaptureSheet({
  open,
  partialTranscript,
  isNoisy,
  noisyText,
  onStop,
  onUseKeypad,
}: CaptureSheetProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 bg-ink/40 flex items-end justify-center">
      <div
        role="dialog"
        aria-label="Listening to seller price"
        className="w-full max-w-[430px] bg-paper rounded-t-sheet border-t border-line p-6 shadow-warm space-y-5 text-center"
      >
        <div className="text-xs font-bold uppercase tracking-wider text-leaf">
          Listening · Audio not saved
        </div>

        <Waveform active={true} isNoisy={isNoisy} noisyText={noisyText} />

        <div className="min-h-[56px] flex items-center justify-center px-3">
          <p className="text-xl font-semibold text-ink">
            {partialTranscript || 'Say e.g. "tamatar ek kilo chalis rupaye"'}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onUseKeypad}
            className="flex-1 min-h-[56px] rounded-xl bg-paper-2 border border-line font-semibold text-sm"
          >
            Type / Keypad
          </button>
          <button
            type="button"
            onClick={onStop}
            className="flex-1 min-h-[56px] rounded-xl bg-chili text-white font-bold text-base"
          >
            Done speaking
          </button>
        </div>
      </div>
    </div>
  );
}
