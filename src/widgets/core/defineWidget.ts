import {
  createElement,
  useMemo,
  type ComponentType,
  type ReactElement,
} from "react";
import type { z } from "zod";
import type {
  WidgetDefinition,
  SettingsFields,
  FieldValues,
  WidgetSettingsProps,
  WidgetProps,
} from "./types";
import { AutoForm, settingsSchema } from "./AutoForm";
import { widgets } from "./registry";

export type RegisteredWidget = ReturnType<typeof createWidget>;

/** 模块加载时注册一次。先校验默认值，避免无效组件进入注册表。 */
export function defineWidget<const F extends SettingsFields, T>(
  definition: WidgetDefinition<F, T>,
) {
  const { id } = definition;
  if (widgets.has(id)) throw new Error(`组件标识重复：${id}`);
  const widget = createWidget(definition);
  widget.createDefaults();
  widgets.set(id, widget);
  return widget;
}

function createWidget<const F extends SettingsFields, T>(
  definition: WidgetDefinition<F, T>,
) {
  if ("schema" in definition) {
    const { settings, schema, Component, ...meta } = definition;
    return { ...meta, ...bind<T>(schema, Component, settings) };
  }
  const { settings, Component, ...meta } = definition;
  const validator = settingsSchema(settings) as unknown as z.ZodType<
    FieldValues<F>
  >;
  return {
    ...meta,
    ...bind<FieldValues<F>>(validator, Component, (props) =>
      createElement(AutoForm, {
        fields: settings,
        value: props.value as Record<string, string | number | boolean>,
        onChange: (next) => props.onChange(next as FieldValues<F>),
      }),
    ),
  };
}

function bind<T>(
  validator: z.ZodType<T>,
  Component: ComponentType<WidgetProps<T>>,
  Settings?: ComponentType<WidgetSettingsProps<T>>,
) {
  function parseSettings(value: unknown = {}) {
    return validator.parse(value);
  }
  function Editor({
    value,
    onChange,
  }: {
    value: unknown;
    onChange: (next: unknown) => void;
  }): ReactElement | null {
    return Settings
      ? createElement(Settings, {
          value: parseSettings(value),
          onChange: (next: T) => onChange(validator.parse(next)),
        })
      : null;
  }
  return {
    createDefaults: () => parseSettings(),
    isValidSettings: (value: unknown) => validator.safeParse(value).success,
    Component({ settings }: { settings: unknown }): ReactElement {
      const parsed = useMemo(() => parseSettings(settings), [settings]);
      return createElement(Component, { settings: parsed });
    },
    Settings: Settings ? Editor : undefined,
  };
}
