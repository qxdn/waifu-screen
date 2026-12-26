import type { ElectrobunConfig } from "electrobun";

const windows = process.platform === "win32";

export default {
  app: {
    name: "WaifuScreen",
    identifier: "com.qxdn.waifu-screen",
    version: "0.1.0",
  },
  build: {
    mainProcess: "cottontail",
    cottontail: {
      entrypoint: "src/bun/index.ts",
    },
    // 频谱采集依赖 WASAPI，其他平台不打包采集线程和原生模块。
    views: windows
      ? {
          spectrum: {
            entrypoint: "src/widgets/spectrum/worker.ts",
            format: "esm",
          },
        }
      : {},
    copy: {
      dist: "views/mainview",
      ...(windows
        ? {
            "node_modules/audify/build/Release/audify.node":
              "spectrum/audify.node",
            "node_modules/audify/build/Release/opus.dll": "spectrum/opus.dll",
            "node_modules/audify/build/Release/rtaudio.dll":
              "spectrum/rtaudio.dll",
          }
        : {}),
      // 将当前平台的可执行文件和许可证一同发布，运行时无需 Node 或全局 CLI。
      [`node_modules/@ccusage/ccusage-${process.platform}-${process.arch}`]:
        "tools/ccusage",
    },
    // Ignore Vite output in watch mode — HMR handles view rebuilds separately
    watchIgnore: ["dist/**"],
    mac: {
      bundleCEF: false,
    },
    linux: {
      bundleCEF: false,
    },
    win: { icon: "assets/icon.ico", bundleCEF: false },
  },
} satisfies ElectrobunConfig;
