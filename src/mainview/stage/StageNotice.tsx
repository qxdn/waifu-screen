import { RefreshCw, RotateCcw } from "lucide-react";
import { ShittimLogo } from "@/components/ShittimLogo";
import { WarningIcon } from "./WarningIcon";
import "./stage-notice.css";

interface StageNoticeProps {
  status: "loading" | "ready" | "error" | "recovering";
  cover?: string;
  onRetry(): void;
}

/** 加载时显示静态封面。封面缺失或读取失败时，仍能看到底下的启动页标志。 */
export function StageNotice({ status, cover, onRetry }: StageNoticeProps) {
  const recovering = status === "recovering";

  return (
    <div
      className="stage-notice"
      data-status={status}
      aria-hidden={status === "ready"}
    >
      <div className="stage-emblem">
        <ShittimLogo className="w-full" />
      </div>
      {cover && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${cover}")` }}
        />
      )}
      {status === "error" && (
        <div className="stage-failure">
          <WarningIcon aria-hidden="true" className="size-[1.21em]" />
          <span role="alert">加载失败</span>
          <button type="button" className="stage-retry" onClick={onRetry}>
            <span>
              <RotateCcw
                aria-hidden="true"
                className="size-[1em]"
                strokeWidth={2.6}
              />
              重新加载
            </span>
          </button>
        </div>
      )}
      {(status === "loading" || recovering) && (
        <div
          className="stage-progress"
          role="status"
          aria-label={recovering ? "正在恢复画面" : "正在加载"}
        >
          {recovering && (
            <RefreshCw
              aria-hidden="true"
              className="size-[1.37em] motion-safe:animate-spin"
            />
          )}
          <span aria-hidden="true">
            {recovering ? "正在恢复画面" : "Now Loading"}
            <span className="stage-dots">
              <i />
              <i />
              <i />
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
