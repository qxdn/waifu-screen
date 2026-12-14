import type { ReactNode } from "react";
import { FullscreenProvider } from "./platform/FullscreenProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  return <FullscreenProvider>{children}</FullscreenProvider>;
}
