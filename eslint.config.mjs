import { posix, relative } from "node:path";
import { isBuiltin } from "node:module";
import { fileURLToPath, URL } from "node:url";
import js from "@eslint/js";
import hooks from "eslint-plugin-react-hooks";
import ts from "typescript-eslint";

const root = fileURLToPath(new URL(".", import.meta.url));

function violation(file, specifier) {
  const [layer, group, kind, widget] = file.split("/");
  const platform = layer === "src" && group === "platform";
  if (specifier.startsWith("@tauri-apps/") && !platform)
    return "请通过 src/platform 访问 Tauri";
  if (
    layer !== "server" &&
    (isBuiltin(specifier) || /^bun(:|$)/.test(specifier))
  )
    return "仅后端允许使用 Node 或 Bun 内置模块";
  if (!specifier.startsWith(".") && !specifier.startsWith("@/")) return;

  const target = posix.normalize(
    specifier.startsWith("@/")
      ? "src/" + specifier.slice(2)
      : posix.join(posix.dirname(file), specifier),
  );
  if (![layer, "shared"].includes(target.split("/")[0]))
    return "跨层通信只能依赖 shared";
  if (group === "widgets" && kind === "builtin" && widget) {
    if (
      target.startsWith("src/widgets/builtin/") &&
      target.split("/")[3] !== widget
    )
      return "插件不能直接依赖其他插件";
    if (/^src\/platform(\/|$)/.test(target))
      return "插件只能使用注入的数据接口";
  }
}

const boundaries = {
  create(context) {
    const file = relative(root, context.filename).replaceAll("\\", "/");
    function check(node) {
      const id = node.source?.value;
      if (typeof id !== "string") return;
      const message = violation(file, id);
      if (message) context.report({ node, message });
    }
    return {
      ImportDeclaration: check,
      ExportAllDeclaration: check,
      ExportNamedDeclaration: check,
      ImportExpression: check,
    };
  },
};

export default ts.config(
  {
    ignores: [
      "dist/**",
      "src-tauri/**",
      ".github/modernize/**",
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { "react-hooks": hooks },
    rules: hooks.configs.recommended.rules,
  },
  {
    files: ["{src,server,shared}/**/*.{ts,tsx}"],
    plugins: { project: { rules: { boundaries } } },
    rules: { "project/boundaries": "error" },
  },
);
