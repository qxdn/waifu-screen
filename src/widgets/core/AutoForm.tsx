import { z } from "zod";
import { useId } from "react";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type {
  FieldValues,
  SettingsField,
  SettingsFields,
  WidgetSettingsProps,
} from "./types";

function rule(field: SettingsField): z.ZodType<Value> {
  switch (field.type) {
    case "radio":
    case "select":
      return z.enum(field.options.map((o) => o.value));
    case "switch":
      return z.boolean();
    case "text":
      return z.string();
    case "color":
      return z.string().regex(/^#[a-f0-9]{6}$/i);
    case "number":
    case "slider":
      return z.number().min(field.min).max(field.max);
  }
}

export function settingsSchema(fields: SettingsFields) {
  return z.strictObject(
    Object.fromEntries(
      Object.entries(fields).map(([key, field]) => [
        key,
        rule(field).prefault(field.default),
      ]),
    ),
  );
}

type Value = string | number | boolean;

/** 控件只更新当前字段，整份草稿由 AutoForm 合并。 */
function renderControl(
  id: string,
  field: SettingsField,
  value: Value,
  change: (value: Value) => void,
) {
  switch (field.type) {
    case "radio":
      return (
        <RadioGroup
          aria-label={field.label}
          className="grid-cols-2"
          value={String(value)}
          onValueChange={change}
        >
          {field.options.map((option) => (
            <FieldLabel
              key={option.value}
              className="cursor-pointer has-[[aria-checked=true]]:border-primary has-[[aria-checked=true]]:bg-accent"
            >
              <Field
                orientation="horizontal"
                className="min-h-11 justify-center"
              >
                <RadioGroupItem value={option.value} />
                {option.label}
              </Field>
            </FieldLabel>
          ))}
        </RadioGroup>
      );
    case "switch":
      return (
        <Switch id={id} checked={Boolean(value)} onCheckedChange={change} />
      );
    case "select":
      return (
        <NativeSelect
          id={id}
          value={String(value)}
          onChange={(e) => change(e.target.value)}
        >
          {field.options.map((o) => (
            <NativeSelectOption key={o.value} value={o.value}>
              {o.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      );
    case "slider":
      return (
        <Slider
          aria-labelledby={id + "-label"}
          min={field.min}
          max={field.max}
          step={field.step}
          value={[Number(value)]}
          onValueChange={([next]) => change(next)}
        />
      );
    case "number":
      // 输入过程中允许暂时留空，失焦时恢复最后一次有效值。
      return (
        <Input
          id={id}
          type="number"
          min={field.min}
          max={field.max}
          step={field.step ?? "any"}
          defaultValue={Number(value)}
          onChange={({ target }) => {
            if (target.validity.valid && Number.isFinite(target.valueAsNumber))
              change(target.valueAsNumber);
          }}
          onBlur={({ target }) => {
            target.value = String(value);
          }}
        />
      );
    case "text":
    case "color":
      return (
        <Input
          id={id}
          type={field.type}
          value={String(value)}
          onChange={(e) => change(e.target.value)}
        />
      );
  }
}

/** 按字段声明顺序生成表单，单选组用选项卡片铺满整行。 */
export function AutoForm<const F extends SettingsFields>({
  fields,
  value,
  onChange,
}: WidgetSettingsProps<FieldValues<F>> & { fields: F }) {
  const prefix = useId();
  return (
    <FieldGroup className="gap-3">
      {Object.entries(fields).map(([key, field]) => {
        const id = prefix + key;
        const control = renderControl(id, field, value[key], (next) =>
          onChange({ ...value, [key]: next }),
        );
        return (
          <Field key={key} orientation="horizontal" className="min-h-11">
            {field.type !== "radio" && (
              <FieldLabel id={id + "-label"} htmlFor={id} className="shrink-0">
                {field.label}
              </FieldLabel>
            )}
            {control}
          </Field>
        );
      })}
    </FieldGroup>
  );
}
