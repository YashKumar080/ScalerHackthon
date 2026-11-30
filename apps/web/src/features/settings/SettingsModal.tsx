import { Download, Trash2, X } from 'lucide-react';
import { useAppStore, selectActiveLocks } from '../../stores/useAppStore';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { settings, updateSettings, allLocks, deleteEverything } = useAppStore();

  if (!open) return null;

  const activeLocks = selectActiveLocks(allLocks);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ locks: allLocks, exportedAt: Date.now() }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `priceboli-record-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/50 flex items-end justify-center">
      <div
        role="dialog"
        aria-label="Settings"
        className="w-full max-w-[430px] max-h-[85dvh] overflow-y-auto bg-paper rounded-t-sheet border-t border-line p-5 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-w-[48px] min-h-[48px] rounded-full bg-paper-2 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="seller-lang" className="text-sm font-semibold">
              Seller language (Translate Mode)
            </label>
            <select
              id="seller-lang"
              value={settings.sellerLang}
              onChange={(e) => updateSettings({ sellerLang: e.target.value as 'en' | 'hi' | 'kn' })}
              className="min-h-[44px] px-3 rounded-xl bg-paper-2 border border-line text-sm font-semibold"
            >
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
              <option value="en">English</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="voice-adapter" className="text-sm font-semibold">
              Speech Adapter
            </label>
            <select
              id="voice-adapter"
              value={settings.adapter}
              onChange={(e) =>
                updateSettings({
                  adapter: e.target.value as 'web-speech' | 'server-asr' | 'demo',
                })
              }
              className="min-h-[44px] px-3 rounded-xl bg-paper-2 border border-line text-sm font-semibold"
            >
              <option value="web-speech">Web Speech (browser)</option>
              <option value="server-asr">Server ASR (/api/asr)</option>
              <option value="demo">Demo Adapter</option>
            </select>
          </div>

          <label className="flex items-center justify-between min-h-[48px]">
            <span className="text-sm font-semibold">Eyes-Free Mode (large mic + voice)</span>
            <input
              type="checkbox"
              checked={settings.eyesFree}
              onChange={(e) => updateSettings({ eyesFree: e.target.checked })}
              className="w-5 h-5 accent-leaf"
            />
          </label>

          <label className="flex items-center justify-between min-h-[48px]">
            <span className="text-sm font-semibold">Sound &amp; Haptics</span>
            <input
              type="checkbox"
              checked={settings.sound}
              onChange={(e) =>
                updateSettings({ sound: e.target.checked, haptics: e.target.checked })
              }
              className="w-5 h-5 accent-leaf"
            />
          </label>

          <label className="flex items-center justify-between min-h-[48px]">
            <span className="text-sm font-semibold">Bill Guard ₹1 rounding tolerance</span>
            <input
              type="checkbox"
              checked={settings.roundingTolerance}
              onChange={(e) => updateSettings({ roundingTolerance: e.target.checked })}
              className="w-5 h-5 accent-leaf"
            />
          </label>
        </div>

        <div className="rounded-card bg-paper-2 border border-line p-4 space-y-2 text-xs text-ink-soft">
          <div className="font-bold text-ink">
            Privacy &amp; Data ({activeLocks.length} active locks)
          </div>
          <p>
            Audio is never saved by default. Only transcripts and SHA-256 integrity hashes are
            stored locally in IndexedDB. Fair Price bands use illustrative sample data.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={exportJson}
            className="min-h-[56px] rounded-xl bg-paper-2 border border-line font-semibold text-sm inline-flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => {
              void deleteEverything().then(onClose);
            }}
            className="min-h-[56px] rounded-xl bg-chili/15 border border-chili text-chili font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete everything
          </button>
        </div>
      </div>
    </div>
  );
}
