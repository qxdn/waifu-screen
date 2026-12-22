import { CloudSun } from "lucide-react";
import { defineWidget } from "../core/defineWidget";
import { weatherSchema } from "./weather";
import { Weather } from "./WeatherCard";
import { WeatherSettings } from "./WeatherSettings";

defineWidget({
  id: "weather",
  name: "天气",
  description: "城市实况 · 左右滑动查看三天预报",
  icon: CloudSun,
  schema: weatherSchema,
  Component: Weather,
  settings: WeatherSettings,
});
