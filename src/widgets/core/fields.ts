/** 所有字段共用的显示名称和默认值。配置中缺少该字段时使用默认值。 */
interface BaseField<T> {
  label: string;
  default: T;
}

/** 选项的 label 用于显示，value 用于保存。默认值必须是其中一个 value。 */
interface ChoiceField extends BaseField<string> {
  options: readonly { label: string; value: string }[];
}

/** min 和 max 是允许的上下限（含边界），step 控制输入控件的调整步长。 */
interface NumericField extends BaseField<number> {
  min: number;
  max: number;
  step?: number;
}

/** 单选按钮组，平铺展示所有选项。 */
export interface RadioField extends ChoiceField {
  type: "radio";
}

/** 下拉列表，每次选择一个选项。 */
export interface SelectField extends ChoiceField {
  type: "select";
}

/** 单行文本输入框，保存字符串。 */
export interface TextField extends BaseField<string> {
  type: "text";
}

/** 颜色选择器，保存 #RRGGBB 格式的颜色值。 */
export interface ColorField extends BaseField<string> {
  type: "color";
}

/** 开关，true 表示开启。 */
export interface SwitchField extends BaseField<boolean> {
  type: "switch";
}

/** 数字输入框，允许直接输入范围内的数值。 */
export interface NumberField extends NumericField {
  type: "number";
}

/** 滑块，通过拖动在给定范围内选择数值。 */
export interface SliderField extends NumericField {
  type: "slider";
}

/** 自动表单支持的字段类型。渲染和校验时通过 type 区分控件。 */
export type SettingsField =
  | RadioField
  | SelectField
  | TextField
  | ColorField
  | SwitchField
  | NumberField
  | SliderField;

/** 单个 Widget 的字段定义，键名对应保存配置中的属性名。 */
export type SettingsFields = Record<string, SettingsField>;

/**
 * 从字段定义推导 Widget 收到的配置对象，去掉 as const 带来的只读修饰。
 * 选项字段用 infer V 提取所有选项值的联合类型，例如 "12h" | "24h"。
 * 其余字段将默认值拓宽为基本类型，例如默认值为 false 时仍允许设为 true。
 */
export type FieldValues<F extends SettingsFields> = {
  -readonly [K in keyof F]: F[K] extends {
    options: readonly { value: infer V extends string }[];
  }
    ? V
    : F[K]["default"] extends number
      ? number
      : F[K]["default"] extends boolean
        ? boolean
        : string;
};
