import { useState } from "react";
import { Check, Maximize, Minimize, Settings2 } from "lucide-react";
import { LoadStatus } from "@/components/LoadStatus";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogClose,
  DialogTitle,
} from "@/components/ui/dialog";
import { StagePicker } from "@/stage/StagePicker";
import { ThemePicker } from "@/components/ThemePicker";
import { useFullscreen } from "@/stores/useFullscreen";
import { useWidgetSettings } from "@/stores/useWidgetSettings";
import { WidgetSettings } from "./WidgetSettings";
import type { WidgetLayout } from "@/pages/desktop/layout";
import "./settings.css";

/** 主题、角色、场景和全屏即时生效，组件设置点击完成才应用。 */
export function Settings({ layout }: { layout: WidgetLayout }) {
  return (
    <DialogContent
      aria-describedby={undefined}
      className="desktop-settings max-h-[calc(100dvh-1.5rem)] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden rounded-2xl bg-card p-0 text-card-foreground shadow-2xl sm:max-w-[min(60rem,96vw)]"
    >
      <DialogTitle className="settings-title flex min-h-15 items-center gap-3 px-6 text-xl font-bold text-white">
        <Settings2 aria-hidden />
        桌面设置
      </DialogTitle>
      <SettingsPanel layout={layout} />
    </DialogContent>
  );
}

/** 草稿只在弹窗打开期间存在，关闭或取消时随内容卸载。 */
function SettingsPanel({ layout }: { layout: WidgetLayout }) {
  const { isFullScreen, loading, error, refresh, setFullScreen } =
    useFullscreen();
  const { settings, apply } = useWidgetSettings();
  const [draft, setDraft] = useState(settings);

  return (
    <>
      <div className="settings-body grid min-h-0 grid-cols-1 overflow-y-auto overscroll-contain md:grid-cols-2">
        <StagePicker />
        <div className="settings-column bg-muted/45">
          <ThemePicker />
          <WidgetSettings
            layout={layout}
            value={draft}
            onChange={(id, next) =>
              setDraft((current) => ({ ...current, [id]: next }))
            }
          />
        </div>
      </div>
      <footer className="grid min-w-0 grid-cols-1 gap-2 border-t px-3 py-3 sm:px-7">
        {loading && isFullScreen === undefined && (
          <LoadStatus state="loading" message="正在读取窗口状态…" />
        )}
        {error && (
          <div className="max-h-[20dvh] overflow-y-auto">
            <LoadStatus state="error" message={error} onRetry={refresh} />
          </div>
        )}
        <div className="flex items-center gap-2 sm:gap-4">
          {isFullScreen !== undefined && (
            <Button
              className="min-h-11 gap-1 px-1 font-semibold text-primary sm:gap-2 sm:px-2 sm:text-base"
              variant="ghost"
              disabled={loading}
              onClick={() => setFullScreen(!isFullScreen)}
            >
              {isFullScreen ? <Minimize /> : <Maximize />}
              {isFullScreen ? "退出全屏" : "进入全屏"}
            </Button>
          )}
          {draft !== settings && (
            <span
              role="status"
              className="ml-auto text-sm text-muted-foreground max-sm:sr-only"
            >
              点击「完成」应用组件设置
            </span>
          )}
          <DialogClose asChild>
            <Button
              variant="secondary"
              className="settings-action ml-auto text-base font-bold"
            >
              取消
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              className="settings-action settings-apply text-base font-bold text-[#273b57] hover:text-[#273b57]"
              onClick={() => apply(draft)}
            >
              <Check aria-hidden strokeWidth={3} />
              完成
            </Button>
          </DialogClose>
        </div>
      </footer>
    </>
  );
}
