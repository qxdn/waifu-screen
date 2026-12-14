import { z } from "zod";
import { createResponseSchema } from "./types/response.ts";

export const windowConfig = z.strictObject({
  displayId: z.number().int().nullable(),
  fullscreen: z.boolean(),
});
export type WindowConfig = z.infer<typeof windowConfig>;

export const setFullScreenRequest = z.strictObject({
  enabled: z.boolean(),
});
export const fullscreenResponse = createResponseSchema(z.boolean());
export type DesktopRPC = {
  bun: {
    requests: {
      isFullScreen: {
        params: undefined;
        response: z.infer<typeof fullscreenResponse>;
      };
      setFullScreen: {
        params: z.infer<typeof setFullScreenRequest>;
        response: z.infer<typeof fullscreenResponse>;
      };
    };
    messages: Record<never, never>;
  };
  webview: { requests: Record<never, never>; messages: Record<never, never> };
};
