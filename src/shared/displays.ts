import { z } from "zod";
import { createResponseSchema } from "./types/response.ts";
import type { SystemSample } from "../widgets/system/source.ts";

export const windowConfig = z.strictObject({
  displayId: z.number().int().nullable(),
  fullscreen: z.boolean(),
});
export type WindowConfig = z.infer<typeof windowConfig>;

export const setFullScreenRequest = z.strictObject({
  enabled: z.boolean(),
});
export const windowResponse = createResponseSchema(windowConfig);
export type DesktopRPC = {
  bun: {
    requests: {
      restoreWindow: {
        params: WindowConfig | null;
        response: z.infer<typeof windowResponse>;
      };
      setFullScreen: {
        params: z.infer<typeof setFullScreenRequest>;
        response: z.infer<typeof windowResponse>;
      };
    };
    messages: { watchSystem: boolean };
  };
  webview: {
    requests: Record<never, never>;
    messages: { displayChanged: number; systemSample: SystemSample };
  };
};
