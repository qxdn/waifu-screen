type Slots = readonly [string | null, string | null, string | null];

export interface WidgetLayout {
  readonly left: Slots;
  readonly right: Slots;
}

/** 每个位置只记录组件 ID，null 表示空位。 */
export const defaultLayout: WidgetLayout = {
  left: ["clock", "weather", "market"],
  right: ["system", "token-usage", "spectrum"],
};
