// 在这里显式导入内置组件，模块加载时由 defineWidget 完成注册。
import "./clock/widget";
import "./weather/widget";
import "./market/widget";

export { widgets } from "./core/registry";
