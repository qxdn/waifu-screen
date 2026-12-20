import type { ElectrobunConfig } from "electrobun";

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
    copy: { dist: "views/mainview" },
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
