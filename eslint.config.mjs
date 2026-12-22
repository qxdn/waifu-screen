import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default defineConfig([
  {
    ignores: [
      ".hutch/**",
      ".cottontail-tmp/**",
      "dist/**",
      "build/**",
      "artifacts/**",
      ".github/modernize/**",
    ],
  },
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    extends: [tseslint.configs.recommended],
  },
  {
    files: ["src/{mainview,widgets}/**/*.{ts,tsx}"],
    extends: [reactHooks.configs.flat.recommended],
  },
]);
