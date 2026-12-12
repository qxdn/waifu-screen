import { ESLint } from "eslint";
import { expect, it } from "vitest";

const eslint = new ESLint();

it.each([
  ["src/App.tsx", "../server/main", false],
  ["src/platform/client.ts", "@tauri-apps/api/window", true],
  ["src/App.tsx", "@tauri-apps/api/window", false],
  ["server/main.ts", "@/App", false],
  ["shared/types.ts", "../server/main", false],
  ["server/main.ts", "../shared/protocol", true],
  ["src/App.tsx", "../shared/protocol", true],
  ["shared/types.ts", "node:fs", false],
  ["src/widgets/builtin/clock/index.ts", "@/widgets/builtin/cpu", false],
  ["src/widgets/builtin/clock/index.ts", "../cpu", false],
  ["src/widgets/builtin/clock/index.ts", "./format", true],
  ["src/widgets/builtin/clock/index.ts", "@/platform/sidecar", false],
  ["src/widgets/builtin/clock/index.ts", "child_process", false],
])("%s → %s", async (filePath, source, allowed) => {
  const [result] = await eslint.lintText(`import "${source}";`, { filePath });
  expect(result.messages.map((m) => m.ruleId)).toEqual(
    allowed ? [] : ["project/boundaries"],
  );
});
