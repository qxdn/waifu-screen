export type SpectrumFrame = number[] | "no-device" | "unavailable";
export type SpectrumCommand = "start" | "stop" | "dispose";
export type SpectrumMessage = SpectrumFrame | "ready" | "closed";

export const bandCount = 24;
export const fftSize = 4096;

/** 将交错声道混成单声道。保留最近一窗，兼容高采样率下一次回调超过一窗的情况。 */
export function appendSamples(
  window: Float32Array,
  pcm: Float32Array,
  channels: number,
) {
  const size = Math.min(window.length, pcm.length / channels);
  window.copyWithin(0, size);
  let offset = pcm.length - size * channels;
  for (let i = window.length - size; i < window.length; i++) {
    window[i] =
      channels === 1 ? pcm[offset] : (pcm[offset] + pcm[offset + 1]) / 2;
    offset += channels;
  }
}

/** 按对数频率分组，低频至少分到一个 FFT 采样点。每组取峰值，避免高频被平均掉。 */
export function spectrumBands(magnitudes: Float32Array, rate: number) {
  const hz = rate / fftSize;
  const high = Math.min(16000, rate / 2);
  let start = Math.max(1, Math.round(40 / hz));
  return Array.from({ length: bandCount }, (_, i) => {
    const frequency = 40 * (high / 40) ** ((i + 1) / bandCount);
    const end = Math.min(
      magnitudes.length,
      Math.max(start + 1, Math.round(frequency / hz)),
    );
    let peak = 0;
    for (; start < end; start++) {
      if (magnitudes[start] > peak) peak = magnitudes[start];
    }
    // 正弦信号经过 Hann 窗后的满幅峰值约为 N/4，映射 -75 到 -10 dB。
    const db = 20 * Math.log10(peak / (fftSize / 4));
    return Math.max(0, Math.min(1, (db + 75) / 65));
  });
}
