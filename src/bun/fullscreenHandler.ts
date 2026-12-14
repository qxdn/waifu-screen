import { ErrorCodes } from "../shared/constants/error-code.ts";
import { setFullScreenRequest } from "../shared/displays.ts";
import { traceRequest } from "./utils/traceRequest.ts";
import { fail, success } from "./utils/respond.ts";

export function fullscreenHandler(
  isFullScreen: () => boolean,
  setFullScreen: (enabled: boolean) => boolean,
) {
  return {
    isFullScreen: () =>
      traceRequest("rpc.isFullScreen", () => success(isFullScreen())),
    setFullScreen: (input: unknown) =>
      traceRequest("rpc.setFullScreen", () => {
        const request = setFullScreenRequest.safeParse(input);
        if (!request.success) return fail(ErrorCodes.INVALID_REQUEST);
        return success(setFullScreen(request.data.enabled));
      }),
  };
}
