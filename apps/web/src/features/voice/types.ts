export type VoiceLang = 'hi-IN' | 'kn-IN' | 'en-IN';

export type AdapterName = 'web-speech' | 'server-asr' | 'demo';

export interface VoiceInResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
  adapter: AdapterName;
}

export interface VoiceInCallbacks {
  onPartial?: (transcript: string) => void;
  onFinal: (result: VoiceInResult) => void;
  onError: (err: string) => void;
  onLevel?: (rms: number, isNoisy: boolean) => void;
}

export interface VoiceInAdapter {
  readonly name: AdapterName;
  isAvailable(): boolean;
  start(lang: VoiceLang, callbacks: VoiceInCallbacks): Promise<void>;
  stop(): Promise<void>;
}

export interface SpeakOptions {
  lang: 'en' | 'hi' | 'kn';
  rate?: number;
  onWordBoundary?: (charIndex: number) => void;
  onEnd?: () => void;
}

export interface VoiceOutAdapter {
  speak(text: string, options: SpeakOptions): Promise<void>;
  stop(): void;
}
