import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

/** 卡片提供容器尺寸和无障碍名称，显示区域全部留给组件。 */
export function WidgetCard({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return (
    <Card
      role="region"
      aria-label={name}
      className="grid min-h-0 min-w-0 grid-rows-1 rounded-[0.85em] border-2 border-white bg-card/95 py-0 text-[length:var(--unit)] shadow-xs ring-0 [container-type:size]"
    >
      {children}
    </Card>
  );
}
