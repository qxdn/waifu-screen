import { useState } from "react";
import { LoadStatus } from "@/components/LoadStatus";
import { ShittimLogo } from "@/components/ShittimLogo";
import { useTheme } from "@/stores/useTheme";
import { FingerEffect } from "./FingerEffect";
import { FingerprintButton } from "./FingerprintButton";
import "./startup.css";

const portraits = {
  plana: "/images/startup/plana.png",
  arona: "/images/startup/arona.png",
};

export function Startup({ onEnter }: { onEnter: () => void }) {
  const { theme } = useTheme();
  const [booted, setBooted] = useState(false);
  const [image, setImage] = useState<"loading" | "ready" | "failed">("loading");
  const [unlocking, setUnlocking] = useState(false);
  const waiting = booted && image === "ready";

  return (
    <main
      className="relative grid h-dvh touch-none place-items-center overflow-hidden select-none"
      onContextMenu={(event) => event.preventDefault()}
    >
      {image === "failed" ? (
        <div className="grid aspect-[2/1] w-[min(92vw,140dvh,32rem)] overflow-hidden rounded-2xl border-2 border-white shadow-sm [container-type:size]">
          <LoadStatus
            state="error"
            message="指尖画面加载失败"
            onRetry={() => setImage("loading")}
          />
        </div>
      ) : (
        <div
          className="finger-frame"
          data-character={theme}
          data-ready={waiting}
        >
          <img
            className="pointer-events-none absolute size-full"
            src={portraits[theme]}
            draggable={false}
            alt=""
            onLoad={() => setImage("ready")}
            onError={() => setImage("failed")}
          />
          {waiting && !unlocking && (
            <FingerprintButton onConfirm={() => setUnlocking(true)} />
          )}
          {waiting && <FingerEffect active={unlocking} onFinish={onEnter} />}
        </div>
      )}
      {!waiting && image !== "failed" && (
        <div
          className="boot absolute inset-0 grid place-items-center"
          role="status"
          aria-label="正在启动"
        >
          <ShittimLogo
            className="w-[min(50dvh,74vw)]"
            onFinish={() => setBooted(true)}
          />
        </div>
      )}
    </main>
  );
}
