import { Electroview } from "electrobun/view";
import { fullscreenResponse, type DesktopRPC } from "../../shared/displays";

const rpc = Electroview.defineRPC<DesktopRPC>({
  maxRequestTime: 5000,
  handlers: { requests: {} },
});
new Electroview({ rpc });

export async function isFullScreen() {
  return unwrap(await rpc.request.isFullScreen());
}

export async function setFullScreen(enabled: boolean) {
  return unwrap(await rpc.request.setFullScreen({ enabled }));
}

function unwrap(response: unknown) {
  const result = fullscreenResponse.parse(response);
  if (!result.success)
    throw new Error(result.errorMessage + " · " + result.traceId);
  return result.data;
}
