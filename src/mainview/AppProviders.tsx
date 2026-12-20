import type { ReactNode } from "react";
import { StageProvider } from "./stage/StageProvider";
import { FullscreenProvider } from "./platform/FullscreenProvider";

/** 让桌面和设置面板共享全屏状态及舞台偏好。 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <FullscreenProvider>
      <StageProvider>{children}</StageProvider>
    </FullscreenProvider>
  );
}
