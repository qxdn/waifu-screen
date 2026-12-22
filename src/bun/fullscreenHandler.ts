import { ErrorCodes } from "../shared/constants/error-code.ts";
import {
  setFullScreenRequest,
  windowConfig,
  type WindowConfig,
} from "../shared/displays.ts";
import { traceRequest } from "./utils/traceRequest.ts";
import { fail, success } from "./utils/respond.ts";

/** 校验来自 WebView 的窗口偏好，响应始终返回桌面确认的实际状态。 */
export function fullscreenHandler(
  restoreWindow: (saved: WindowConfig | null) => WindowConfig,
  setFullScreen: (enabled: boolean) => WindowConfig,
) {
  return {
    restoreWindow: (input: unknown) =>
      traceRequest("rpc.restoreWindow", () => {
        const request = windowConfig.nullable().safeParse(input);
        if (!request.success) return fail(ErrorCodes.INVALID_REQUEST);
        return success(restoreWindow(request.data));
      }),
    setFullScreen: (input: unknown) =>
      traceRequest("rpc.setFullScreen", () => {
        const request = setFullScreenRequest.safeParse(input);
        if (!request.success) return fail(ErrorCodes.INVALID_REQUEST);
        return success(setFullScreen(request.data.enabled));
      }),
  };
}
