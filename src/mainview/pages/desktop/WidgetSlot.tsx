import { LoadStatus } from "@/components/LoadStatus";
import { WidgetBoundary } from "@/components/WidgetBoundary";
import { WidgetCard } from "@/components/WidgetCard";
import { widgets } from "../../../widgets";
import { useWidgetSettings } from "@/stores/useWidgetSettings";

/** 按组件 ID 查找定义和配置，React 负责挂载与卸载。 */
export function WidgetSlot({ widgetId }: { widgetId: string }) {
  const widget = widgets.get(widgetId);
  const settings = useWidgetSettings((state) => state.settings[widgetId]);
  return (
    <WidgetCard name={widget?.name ?? widgetId}>
      <WidgetBoundary>
        {widget ? (
          <widget.Component settings={settings} />
        ) : (
          <LoadStatus state="error" message="组件不可用" />
        )}
      </WidgetBoundary>
    </WidgetCard>
  );
}
