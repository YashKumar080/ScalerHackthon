import { WebSpeechAdapter } from './adapters/WebSpeechAdapter';
import { ServerAsrAdapter } from './adapters/ServerAsrAdapter';
import { DemoAdapter, sharedDemoAdapter } from './adapters/DemoAdapter';
import type { AdapterName, VoiceInAdapter, VoiceLang } from './types';

export * from './types';
export { WebSpeechAdapter, ServerAsrAdapter, DemoAdapter, sharedDemoAdapter };
export { voiceOut, BrowserTtsAdapter } from './tts';
export { triggerHaptic, playTone } from './sound';
export { computeRms, estimateSnrDb } from './vad';

export function toBcp47(lang: 'en' | 'hi' | 'kn'): VoiceLang {
  if (lang === 'hi') return 'hi-IN';
  if (lang === 'kn') return 'kn-IN';
  return 'en-IN';
}

export function pickVoiceInAdapter(preferred?: AdapterName): VoiceInAdapter {
  if (preferred === 'demo') return sharedDemoAdapter;
  if (preferred === 'server-asr') {
    const server = new ServerAsrAdapter();
    if (server.isAvailable()) return server;
  }
  const webSpeech = new WebSpeechAdapter();
  if (preferred !== 'server-asr' && webSpeech.isAvailable()) {
    return webSpeech;
  }
  const server = new ServerAsrAdapter();
  if (server.isAvailable()) return server;
  return sharedDemoAdapter;
}
