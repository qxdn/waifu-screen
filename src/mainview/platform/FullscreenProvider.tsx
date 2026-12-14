import {
  createContext,
  useContext,
  type ReactNode,
  useCallback,
  useEffect,
  useState,
} from "react";
import * as client from "./client";

type FullscreenState = {
  isFullScreen: boolean | undefined;
  error: string;
  loading: boolean;
  refresh: () => Promise<void>;
  setFullScreen: (enabled: boolean) => Promise<void>;
};

const FullscreenContext = createContext<FullscreenState | null>(null);

export function FullscreenProvider({ children }: { children: ReactNode }) {
  const [isFullScreen, setIsFullScreen] = useState<boolean>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const syncState = useCallback(async (request: Promise<boolean>) => {
    setLoading(true);
    try {
      setIsFullScreen(await request);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "无法连接桌面");
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(
    () => syncState(client.isFullScreen()),
    [syncState],
  );
  const setFullScreen = useCallback(
    (enabled: boolean) => syncState(client.setFullScreen(enabled)),
    [syncState],
  );

  useEffect(() => {
    const timer = setTimeout(refresh, 0);
    return () => clearTimeout(timer);
  }, [refresh]);

  return (
    <FullscreenContext.Provider
      value={{ isFullScreen, error, loading, refresh, setFullScreen }}
    >
      {children}
    </FullscreenContext.Provider>
  );
}

export function useFullscreen() {
  const context = useContext(FullscreenContext);
  if (!context)
    throw new Error("useFullscreen must be used within FullscreenProvider");
  return context;
}
