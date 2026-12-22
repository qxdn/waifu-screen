import type { RegisteredWidget } from "./defineWidget";

/** 已加载的组件按 ID 注册，桌面布局单独决定启用哪些组件。 */
export const widgets = new Map<string, RegisteredWidget>();
