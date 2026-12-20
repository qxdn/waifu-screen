import { RefreshCw, RotateCcw } from "lucide-react";
import { ShittimLogo } from "@/components/ShittimLogo";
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
          <svg aria-hidden="true" viewBox="0 0 62 62" className="size-[1.21em]">
            <path
              fill="#ffde51"
              d="M26 9Q31 0 36 9L59 49Q63 56 55 56H7Q-1 56 3 49Z"
            />
            <path
              d="M31 22v14m0 10v.2"
              stroke="#253b5a"
              strokeWidth="5.8"
              strokeLinecap="round"
            />
          </svg>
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
