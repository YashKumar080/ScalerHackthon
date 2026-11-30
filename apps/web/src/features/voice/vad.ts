export interface NoiseEstimate {
  rms: number;
  snrDb: number;
  isNoisy: boolean;
}

export function computeRms(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = samples[i]!;
    sum += v * v;
  }
  return Math.sqrt(sum / samples.length);
}

export function estimateSnrDb(noiseFloorRms: number, speechRms: number): NoiseEstimate {
  const floor = Math.max(noiseFloorRms, 1e-5);
  const peak = Math.max(speechRms, floor);
  const snrDb = 20 * Math.log10(peak / floor);
  return {
    rms: speechRms,
    snrDb: Number(snrDb.toFixed(1)),
    isNoisy: snrDb < 10 && noiseFloorRms > 0.03,
  };
}
