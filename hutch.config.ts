export default {
	scripts: {
		install: ["hutch", "install", "--frozen-lockfile"],
		start: "hutch electrobun prepare && hutch pm vite build && hutch electrobun dev",
		dev: "hutch electrobun prepare && hutch pm vite build && hutch electrobun dev --watch",
		"dev:hmr": ["hutch", "pm", "concurrently", "hutch run hmr", "hutch run start"],
		hmr: "hutch electrobun prepare && hutch pm vite --port 5173",
		build: "hutch electrobun prepare && hutch pm vite build && hutch electrobun build --env=stable",
		"build:canary": "hutch electrobun prepare && hutch pm vite build && hutch electrobun build --env=canary",
	},
	electrobun: {
		version: "2.0.1",
	},
	packageManager: "bun",
};
