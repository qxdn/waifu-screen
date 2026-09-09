import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { electrobunViteAliases } from "./.hutch/devkit/api/config/electrobun-vite";

export default defineConfig({
	plugins: [react()],
	resolve: {
		alias: {
			...electrobunViteAliases(resolve(__dirname, ".hutch/devkit")),
			"electrobun/view": resolve(
				__dirname,
				".hutch/devkit/api/browser/index.ts",
			),
			"@": resolve(__dirname, "src/mainview"),
		},
	},
	root: "src/mainview",
	publicDir: "../../public",
	build: {
		outDir: "../../dist",
		emptyOutDir: true,
	},
	server: {
		port: 5173,
		strictPort: true,
	},
});
