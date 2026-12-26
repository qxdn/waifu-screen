import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import type { z } from "zod";
import type { FieldValues, SettingsFields } from "./fields";

export type { FieldValues, SettingsField, SettingsFields } from "./fields";

/** 卡片只接收自身已校验的设置。 */
export interface WidgetProps<T> {
  settings: Readonly<T>;
}

/** 表单把修改交给宿主，组件本身不负责保存。 */
export interface WidgetSettingsProps<T> {
  value: Readonly<T>;
  onChange: (next: T) => void;
}

interface WidgetMeta {
  id: string;
  name: string;
  description?: string;
  icon: LucideIcon;
}

export type WidgetDefinition<F extends SettingsFields, T> = WidgetMeta &
  (
    | {
        settings: F;
        Component: ComponentType<WidgetProps<FieldValues<F>>>;
      }
    | {
        schema: z.ZodType<T>;
        /** 仅在该组件没有保存过设置时传给 schema。 */
        initialSettings?: Partial<T>;
        settings?: ComponentType<WidgetSettingsProps<T>>;
        Component: ComponentType<WidgetProps<T>>;
      }
  );
