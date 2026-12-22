import { ChevronDown, LayoutGrid } from "lucide-react";
import { Accordion } from "radix-ui";
import { WidgetBoundary } from "@/components/WidgetBoundary";
import type { WidgetLayout } from "@/pages/desktop/layout";
import { widgets } from "../../../widgets";

/** 按桌面顺序分组，切换展开项时由设置面板保留各组件的草稿。 */
export function WidgetSettings({
  layout,
  value,
  onChange,
}: {
  layout: WidgetLayout;
  value: Readonly<Record<string, unknown>>;
  onChange: (id: string, settings: unknown) => void;
}) {
  const editable = [...layout.left, ...layout.right].flatMap((id) => {
    const widget = id === null ? undefined : widgets.get(id);
    return widget?.Settings ? [{ widget, Settings: widget.Settings }] : [];
  });
  if (!editable.length) return null;

  // TODO: 后续重新设计组件设置的布局和交互，当前暂用折叠列表。
  return (
    <section className="grid min-w-0 gap-2">
      <h3 className="settings-heading">
        <LayoutGrid className="size-5 text-primary" aria-hidden />
        组件
      </h3>
      <Accordion.Root
        type="single"
        collapsible
        defaultValue={editable[0].widget.id}
        className="grid gap-2"
      >
        {editable.map(({ widget, Settings }) => (
          <Accordion.Item
            key={widget.id}
            value={widget.id}
            className="settings-widget min-w-0 rounded-xl border bg-card"
          >
            <Accordion.Header asChild>
              <h4>
                <Accordion.Trigger className="group flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-xl px-3 text-left font-semibold hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                  <widget.icon
                    className="size-4.5 shrink-0 text-primary"
                    aria-hidden
                  />
                  <span className="max-w-1/2 shrink-0 truncate">
                    {widget.name}
                  </span>
                  {widget.description && (
                    <span className="truncate text-sm font-normal text-muted-foreground">
                      {widget.description}
                    </span>
                  )}
                  <ChevronDown
                    aria-hidden
                    className="ml-auto size-4.5 shrink-0 text-muted-foreground group-data-[state=open]:rotate-180"
                  />
                </Accordion.Trigger>
              </h4>
            </Accordion.Header>
            <Accordion.Content className="@container/status-row px-3 pb-3">
              <WidgetBoundary errorMessage="组件设置加载失败">
                <Settings
                  value={value[widget.id]}
                  onChange={(next) => onChange(widget.id, next)}
                />
              </WidgetBoundary>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </section>
  );
}
