import type { SpeakOptions, VoiceOutAdapter } from './types';

const BCP47: Record<'en' | 'hi' | 'kn', string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
};

export class BrowserTtsAdapter implements VoiceOutAdapter {
  private currentAudio: HTMLAudioElement | null = null;

  async speak(text: string, options: SpeakOptions): Promise<void> {
    this.stop();

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      await this.fallbackServerTts(text, options);
      return;
    }

    return new Promise<void>((resolve) => {
      const utter = new SpeechSynthesisUtterance(text);
      const targetLang = BCP47[options.lang];
      utter.lang = targetLang;
      utter.rate = options.rate ?? 0.9;

      const voices = window.speechSynthesis.getVoices();
      const match =
        voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(options.lang));
      if (match) utter.voice = match;

      utter.onboundary = (ev) => {
        if (typeof ev.charIndex === 'number') {
          options.onWordBoundary?.(ev.charIndex);
        }
      };

      utter.onend = () => {
        options.onEnd?.();
        resolve();
      };

      utter.onerror = () => {
        options.onEnd?.();
        resolve();
      };

      window.speechSynthesis.speak(utter);
    });
  }

  stop(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
  }

  private async fallbackServerTts(text: string, options: SpeakOptions): Promise<void> {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang: options.lang, speed: options.rate ?? 0.9 }),
      });
      if (!res.ok) {
        options.onEnd?.();
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      this.currentAudio = audio;
      await new Promise<void>((resolve) => {
        audio.onended = () => {
          URL.revokeObjectURL(url);
          options.onEnd?.();
          resolve();
        };
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          options.onEnd?.();
          resolve();
        };
        void audio.play().catch(() => resolve());
      });
    } catch {
      options.onEnd?.();
    }
  }
}

export const voiceOut = new BrowserTtsAdapter();
