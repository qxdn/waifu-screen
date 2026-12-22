import { z } from "zod";

const citySchema = z.object({
  id: z.int().positive(),
  name: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  country: z.string().optional(),
  admin1: z.string().optional(),
  admin2: z.string().optional(),
});

/** 首次启动和旧版空城市配置均使用北京，不读取设备位置。 */
export const defaultCity = {
  id: 1816670,
  name: "北京",
  latitude: 39.9075,
  longitude: 116.39723,
  admin1: "北京市",
  country: "中国",
} satisfies z.output<typeof citySchema>;

// 读取旧配置时忽略曾经保存的温标，保留用户选择的城市。
export const weatherSchema = z.object({
  city: citySchema.nullish().transform((city) => city ?? { ...defaultCity }),
});
export type City = z.output<typeof citySchema>;
export type WeatherConfig = z.output<typeof weatherSchema>;

/** 实况温度为摄氏度，降水为毫米，风速为米每秒。 */
const currentSchema = z.object({
  time: z.iso.datetime({ local: true, precision: -1 }),
  precipitation: z.number().nonnegative(),
  temperature_2m: z.number(),
  relative_humidity_2m: z.number().min(0).max(100),
  weather_code: z.int(),
  wind_speed_10m: z.number().nonnegative(),
  wind_direction_10m: z.number().min(0).max(360),
  is_day: z.union([z.literal(0), z.literal(1)]),
});

async function request(url: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
  });
  if (!response.ok) throw new Error("Open-Meteo 请求失败");
  return response.json();
}

/** 仅按用户提交的地名搜索，不请求设备定位。 */
export async function searchCities(name: string, signal: AbortSignal) {
  const params = new URLSearchParams({ name, language: "zh", count: "5" });
  const data = await request(
    "https://geocoding-api.open-meteo.com/v1/search?" + params,
    signal,
  );
  return z.object({ results: z.array(citySchema).default([]) }).parse(data)
    .results;
}

export const refreshInterval = 15 * 60 * 1000;

/** 各数组按日期下标一一对应。保留缺失值，避免把未知降水量显示成 0 mm。 */
const dailySchema = z.object({
  time: z.array(z.iso.date()).length(3),
  weather_code: z.array(z.int().nullable()).length(3),
  temperature_2m_max: z.array(z.number().nullable()).length(3),
  temperature_2m_min: z.array(z.number().nullable()).length(3),
  precipitation_sum: z.array(z.number().nonnegative().nullable()).length(3),
});

const reportSchema = z.object({
  timezone: z.string().refine((zone) => {
    try {
      new Intl.DateTimeFormat("zh-CN", { timeZone: zone });
      return true;
    } catch {
      return false;
    }
  }),
  current: currentSchema,
  daily: dailySchema,
});
export type WeatherReport = z.output<typeof reportSchema>;

/** 每个地点单独缓存。旧版缺少预报的缓存会在下次请求时替换。 */
export function readWeather(city: City) {
  try {
    const data = localStorage.getItem("weather." + city.id);
    return data ? reportSchema.parse(JSON.parse(data)) : null;
  } catch {
    return null;
  }
}

// 从校验规则提取请求字段。接口自动返回 time，无需把它放进查询参数。
function variables(shape: z.ZodRawShape) {
  return Object.keys(shape)
    .filter((key) => key !== "time")
    .join(",");
}

/** 实况与三天预报使用同一次请求，日期和每日统计均按所选城市的时区划分。 */
export async function fetchWeather(city: City, signal: AbortSignal) {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: variables(currentSchema.shape),
    daily: variables(dailySchema.shape),
    forecast_days: "3",
    timezone: "auto",
    wind_speed_unit: "ms",
  });
  const data = await request(
    "https://api.open-meteo.com/v1/forecast?" + params,
    signal,
  );
  const report = reportSchema.parse(data);
  signal.throwIfAborted();
  try {
    localStorage.setItem("weather." + city.id, JSON.stringify(report));
  } catch {
    /* 配额不足时只更新卡片。 */
  }
  return report;
}
