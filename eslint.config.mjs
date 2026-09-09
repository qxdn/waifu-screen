import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";
import jsdoc from "eslint-plugin-jsdoc";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default defineConfig([
	{
		ignores: [
			"**/node_modules/**",
			"**/.hutch/**",
			"**/.cottontail-tmp/**",
			"**/dist/**",
			"**/build/**",
			"**/artifacts/**",
			"**/resources/tokscale/**",
		],
	},
	{
		files: ["**/*.{js,mjs,cjs}"],
		extends: [js.configs.recommended],
		languageOptions: { globals: globals.node },
	},
	{
		files: ["src/**/*.{ts,tsx}"],
		extends: [
			js.configs.recommended,
			tseslint.configs.recommendedTypeChecked,
			tseslint.configs.stylisticTypeChecked,
		],
		languageOptions: {
			globals: { ...globals.browser, ...globals.node },
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
			},
		},
		plugins: { jsdoc },
		rules: {
			"jsdoc/require-jsdoc": [
				"error",
				{
					contexts: [
						"ExportNamedDeclaration",
						"ExportDefaultDeclaration",
					],
					require: {
						ArrowFunctionExpression: false,
						ClassDeclaration: false,
						FunctionDeclaration: false,
						FunctionExpression: false,
					},
				},
			],
		},
	},
	{
		files: ["src/mainview/**/*.{ts,tsx}"],
		extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
		rules: {
			"react-hooks/set-state-in-effect": "off",
			"react-refresh/only-export-components": "off",
		},
	},
	{
		files: ["src/mainview/components/ui/**/*.{ts,tsx}"],
		rules: {
			// shadcn 组件由工具生成，不强制维护项目级导出注释。
			"jsdoc/require-jsdoc": "off",
		},
	},
]);
