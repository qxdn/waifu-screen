import { Maximize, Minimize } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StagePicker } from "@/stage/StagePicker";
import { ThemePicker } from "@/components/ThemePicker";
import { useFullscreen } from "@/platform/FullscreenProvider";

/** 提供界面主题、舞台角色、场景和全屏设置。切换主题会保留舞台选择。 */
export function Settings() {
  const { isFullScreen, loading, error, refresh, setFullScreen } =
    useFullscreen();
  return (
    <DialogContent
      aria-describedby={undefined}
      className="max-h-[92dvh] overflow-y-auto rounded-2xl bg-card p-6 text-card-foreground shadow-2xl sm:max-w-[30rem]"
    >
      <DialogHeader>
        <DialogTitle className="text-lg font-bold">桌面设置</DialogTitle>
      </DialogHeader>
      <ThemePicker />
      <StagePicker />
      {isFullScreen !== undefined && (
        <Button
          className="min-h-11 w-full"
          variant="secondary"
          disabled={loading}
          onClick={() => setFullScreen(!isFullScreen)}
        >
          {isFullScreen ? <Minimize /> : <Maximize />}
          {isFullScreen ? "退出全屏" : "进入全屏"}
        </Button>
      )}
      {error && (
        <div role="alert" className="text-destructive">
          {error}{" "}
          <Button onClick={refresh} disabled={loading}>
            重试
          </Button>
        </div>
      )}
    </DialogContent>
  );
}
