import { useEffect, useState } from "react";
import { CloudRain, Droplet, MapPin, Wind } from "lucide-react";
import { LoadStatus } from "@/components/LoadStatus";
import { WidgetCarousel } from "../core/WidgetCarousel";
import type { WidgetProps } from "../core/types";
import { condition, WeatherIcon } from "./WeatherIcon";
import {
  fetchWeather,
  readWeather,
  refreshInterval,
  type WeatherConfig,
  type WeatherReport,
} from "./weather";
import "./weather.css";

function degrees(temp: number | null) {
  return temp === null ? "—" : Math.round(temp) + "°";
}
const directions = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
// 10 米高度风速（m/s）对应的各级下限，精度取 0.1 m/s。
const thresholds = [
  0.3, 1.6, 3.4, 5.5, 8, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7, 37, 41.5,
  46.2, 51, 56.1,
];
function wind(current: WeatherReport["current"]) {
  const speed = Math.round(current.wind_speed_10m * 10) / 10;
  const level = thresholds.filter((min) => speed >= min).length;
  const direction = directions[Math.round(current.wind_direction_10m / 45) % 8];
  return level ? `${direction}风 ${level}级` : "无风";
}

/** 预报日期来自城市当地。跨日或离线时，过期的预报直接显示月日。 */
function Forecast({
  daily,
  today,
}: {
  daily: WeatherReport["daily"];
  today: string;
}) {
  return (
    <div className="weather-days">
      {daily.time.map((date, i) => {
        const rain = daily.precipitation_sum[i];
        const kind = condition(daily.weather_code[i]);
        return (
          <div className="weather-day" key={date}>
            <time dateTime={date}>
              {daily.time[0] === today
                ? ["今天", "明天", "后天"][i]
                : date.slice(5).replace("-", "/")}
            </time>
            <WeatherIcon kind={kind} />
            {kind}
            <b>
              {degrees(daily.temperature_2m_max[i])}{" "}
              <span>/ {degrees(daily.temperature_2m_min[i])}</span>
            </b>
            <div className="flex items-center gap-[1cqw] text-sky-100">
              <Droplet
                aria-hidden
                className="size-[1em] fill-sky-300 stroke-none"
              />
              {rain === null ? "—" : rain + " mm"}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** 地点变更时重新挂载，旧请求和计时器随旧城市一起清理。 */
export function Weather({ settings }: WidgetProps<WeatherConfig>) {
  return <Report key={settings.city.id} {...settings} />;
}

function Report({ city }: WeatherConfig) {
  const [report, setReport] = useState(() => readWeather(city));
  const [now, setNow] = useState(() => new Date());
  const timezone = report?.timezone;
  // 按城市时区生成 YYYY-MM-DD，与预报的 daily.time 比较，避免电脑和城市跨日不同步。
  const today = now.toLocaleDateString("sv-SE", { timeZone: timezone });

  // 时钟按城市时区走时，和天气数据的刷新频率分开。
  useEffect(() => {
    let timer: number;
    function tick() {
      const date = new Date();
      setNow(date);
      timer = window.setTimeout(tick, 60000 - (date.getTime() % 60000));
    }
    timer = window.setTimeout(tick, 60000 - (Date.now() % 60000));
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const task = new AbortController();
    async function update() {
      const next = await fetchWeather(city, task.signal).catch(() => null);
      if (next && !task.signal.aborted) setReport(next);
    }

    // 启动、切换城市或当地跨日时立即请求，之后每 15 分钟刷新一次。
    const initial = window.setTimeout(update, 0);
    const timer = window.setInterval(update, refreshInterval);
    return () => {
      task.abort();
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, [city, today]);

  if (!report) return <LoadStatus state="loading" message="正在获取天气…" />;

  const { current, daily } = report;
  const kind = condition(current.weather_code);
  const night = !current.is_day;
  const time = now.toLocaleTimeString("zh-CN", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const date = now.toLocaleDateString("zh-CN", {
    timeZone: timezone,
    month: "long",
    day: "numeric",
  });
  return (
    <div
      className="weather"
      data-night={night}
      data-overcast={current.weather_code >= 3}
    >
      <WidgetCarousel label="天气实况与三天预报">
        <div className="weather-now">
          <div className="weather-summary">
            <div className="min-w-0">
              <div className="flex items-center gap-[1cqw] font-semibold">
                <MapPin aria-hidden className="size-[1em] shrink-0" />
                <span className="truncate">{city.name}</span>
              </div>
              <time className="weather-clock">{time}</time>
              <div className="weather-date">
                {date}
                {"\u3000"}
                {now.toLocaleDateString("zh-CN", {
                  timeZone: timezone,
                  weekday: "long",
                })}
              </div>
            </div>
            <div className="weather-condition">
              <WeatherIcon kind={kind} night={night} />
              <div>
                <strong>
                  {Math.round(current.temperature_2m)}
                  <sup>°C</sup>
                </strong>
                <div>{kind}</div>
              </div>
            </div>
          </div>
          <div className="weather-strip">
            <span aria-label={`降水量 ${current.precipitation} 毫米`}>
              <CloudRain aria-hidden />
              {current.precipitation.toFixed(1)} mm
            </span>
            <span aria-label={`湿度 ${current.relative_humidity_2m}%`}>
              <Droplet aria-hidden className="fill-sky-300 stroke-none" />
              {current.relative_humidity_2m}%
            </span>
            <span>
              <Wind aria-hidden />
              {wind(current)}
            </span>
          </div>
        </div>
        <Forecast daily={daily} today={today} />
      </WidgetCarousel>
    </div>
  );
}
