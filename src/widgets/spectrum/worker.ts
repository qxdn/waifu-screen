import Meyda from "meyda";
import {
  appendSamples,
  fftSize,
  spectrumBands,
  type SpectrumCommand,
  type SpectrumMessage,
} from "./source";

// 直接加载随应用发布的原生模块。两个常量分别对应 WINDOWS_WASAPI 和 RTAUDIO_FLOAT32。
const { RtAudio } = globalThis.require(
  process.cwd() + "/../Resources/app/spectrum/audify.node",
) as typeof import("audify");
const audio = new RtAudio(7);
const float32 = 0x10;
const samples = new Float32Array(fftSize);
Meyda.bufferSize = fftSize;
Meyda.windowingFunction = "hanning";

let device: number | undefined;
let generation = 0;
let monitor: ReturnType<typeof setInterval> | undefined;

function send(message: SpectrumMessage) {
  globalThis.postMessage(message);
}

/** 停用时只关闭流。Worker 和 RtAudio 在窗口存续期间复用。 */
function stop() {
  generation++;
  device = undefined;
  samples.fill(0);
  try {
    if (audio.isStreamRunning()) audio.stop();
  } finally {
    if (audio.isStreamOpen()) audio.closeStream();
  }
}

function checkDevice() {
  try {
    const deviceId = audio.getDefaultOutputDevice();
    if (device === deviceId && audio.isStreamRunning()) return;
    stop();
    // WASAPI 回环只能选默认播放端点，绝不回退到录音设备。
    const output = audio.getDevices().find((d) => d.id === deviceId);
    if (
      audio.getApi() !== "WASAPI" ||
      !output?.isDefaultOutput ||
      !output.outputChannels ||
      output.inputChannels
    ) {
      send("no-device");
      return;
    }
    const nChannels = Math.min(2, output.outputChannels);
    const rate = output.preferredSampleRate;
    Meyda.sampleRate = rate;
    const current = generation;
    let filled = 0;
    audio.openStream(
      null,
      { deviceId, nChannels, firstChannel: 0 },
      float32,
      rate,
      Math.round(rate / 20),
      "Waifu Screen",
      (pcm) => {
        // 关闭后仍可能收到上一条流已排队的回调。
        if (current !== generation) return;
        const data = new Float32Array(
          pcm.buffer,
          pcm.byteOffset,
          pcm.byteLength / 4,
        );
        appendSamples(samples, data, nChannels);
        filled += data.length / nChannels;
        if (filled < fftSize) return;
        const fft = Meyda.extract(
          ["amplitudeSpectrum"],
          samples,
        )?.amplitudeSpectrum;
        if (fft) send(spectrumBands(fft, rate));
      },
      null,
    );
    audio.start();
    device = deviceId;
  } catch {
    stop();
    send("unavailable");
  }
}

globalThis.addEventListener(
  "message",
  ({ data }: MessageEvent<SpectrumCommand>) => {
    if (data === "start") {
      if (monitor) return;
      checkDevice();
      monitor = setInterval(checkDevice, 3000);
      return;
    }
    clearInterval(monitor);
    monitor = undefined;
    stop();
    if (data === "dispose") send("closed");
  },
);
send("ready");
