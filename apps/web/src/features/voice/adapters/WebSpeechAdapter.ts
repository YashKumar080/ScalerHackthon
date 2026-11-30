import type { VoiceInAdapter, VoiceInCallbacks, VoiceLang } from '../types';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [idx: number]: {
      isFinal: boolean;
      [alt: number]: { transcript: string; confidence: number };
    };
  };
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionInstance) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  const ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return typeof ctor === 'function' ? (ctor as new () => SpeechRecognitionInstance) : null;
}

export class WebSpeechAdapter implements VoiceInAdapter {
  readonly name = 'web-speech' as const;
  private rec: SpeechRecognitionInstance | null = null;
  private stopped = false;

  isAvailable(): boolean {
    return getSpeechRecognitionCtor() !== null;
  }

  async start(lang: VoiceLang, callbacks: VoiceInCallbacks): Promise<void> {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      callbacks.onError('Web Speech API unavailable');
      return;
    }
    this.stopped = false;
    const rec = new Ctor();
    rec.lang = lang;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 3;

    let lastTranscript = '';
    let lastConfidence = 0.85;

    rec.onresult = (event) => {
      let combined = '';
      let isFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        if (!res?.[0]) continue;
        combined += res[0].transcript;
        if (res.isFinal) {
          isFinal = true;
          lastConfidence = res[0].confidence || 0.85;
        }
      }
      lastTranscript = combined.trim();
      if (!isFinal) {
        callbacks.onPartial?.(lastTranscript);
      } else {
        callbacks.onFinal({
          transcript: lastTranscript,
          confidence: lastConfidence,
          isFinal: true,
          adapter: 'web-speech',
        });
      }
    };

    rec.onerror = (ev) => {
      callbacks.onError(ev.error || 'speech_error');
    };

    rec.onend = () => {
      if (!this.stopped && lastTranscript) {
        callbacks.onFinal({
          transcript: lastTranscript,
          confidence: lastConfidence,
          isFinal: true,
          adapter: 'web-speech',
        });
      }
    };

    this.rec = rec;
    rec.start();
  }

  async stop(): Promise<void> {
    this.stopped = true;
    this.rec?.stop();
    this.rec = null;
  }
}
