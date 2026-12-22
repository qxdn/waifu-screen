import { LoaderCircle, RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tablet } from "./Tablet";
import "./status.css";

type LoadStatusProps = {
  message?: string;
} & ({ state: "loading" } | { state: "error"; onRetry?: () => void });

/** 通用加载与失败提示。默认占一行，在尺寸充足的卡片内展开插画。 */
export function LoadStatus(props: LoadStatusProps) {
  const failed = props.state === "error";
  const Icon = failed ? TriangleAlert : LoaderCircle;

  return (
    <div className="load-status">
      <Tablet failed={failed} />
      <Icon
        aria-hidden
        size={20}
        className={failed ? "fill-amber-300" : "motion-safe:animate-spin"}
      />
      <div className="load-message">
        <span role={failed ? "alert" : "status"}>
          {props.message ?? (failed ? "加载失败" : "加载中…")}
        </span>
        {failed && props.onRetry && (
          <Button
            type="button"
            variant="ghost"
            onClick={props.onRetry}
            className="h-[2.4em] min-h-11 cursor-pointer touch-manipulation gap-[0.45em] text-[length:max(0.875rem,0.76em)] font-bold"
          >
            <RotateCcw
              aria-hidden
              className="size-[1.05em]"
              strokeWidth={2.6}
            />
            重试
          </Button>
        )}
      </div>
    </div>
  );
}
