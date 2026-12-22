import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { WidgetSettingsProps } from "../core/types";
import {
  defaultCity,
  searchCities,
  type City,
  type WeatherConfig,
} from "./weather";

/** 同名地点补充省市信息，便于确认选择。 */
function location(city: City) {
  return [
    ...new Set(
      [city.name, city.admin2, city.admin1, city.country].filter(Boolean),
    ),
  ].join(" · ");
}

/** 搜索结果只保留在表单内，点选后才写入设置草稿。 */
export function WeatherSettings({
  value,
  onChange,
}: WidgetSettingsProps<WeatherConfig>) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<City[]>([]);
  const [notice, setNotice] = useState("");
  const pending = useRef<AbortController>();
  useEffect(() => () => pending.current?.abort(), []);

  // 修改关键词或重新搜索时取消上次请求，防止旧结果覆盖新列表。
  function reset() {
    pending.current?.abort();
    setResults([]);
    setNotice("");
  }

  async function search() {
    reset();
    const task = new AbortController();
    pending.current = task;
    setNotice("正在搜索…");
    try {
      const cities = await searchCities(query.trim(), task.signal);
      if (task.signal.aborted) return;
      setResults(cities);
      setNotice(cities.length ? "请选择城市" : "未找到城市，请尝试其他名称");
    } catch {
      if (!task.signal.aborted) setNotice("城市搜索失败，请重试");
    }
  }

  return (
    <div className="grid min-w-0 gap-2">
      <div className="flex items-center gap-2 text-sm">
        <span className="truncate">{location(value.city)}</span>
        {value.city.id !== defaultCity.id && (
          <Button
            type="button"
            variant="ghost"
            className="ml-auto"
            onClick={() => {
              reset();
              onChange({ city: defaultCity });
            }}
          >
            恢复默认城市
          </Button>
        )}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void search();
        }}
      >
        <Input
          className="h-11"
          aria-label="城市名称"
          placeholder="输入城市名，如北京"
          value={query}
          maxLength={80}
          onChange={(event) => {
            reset();
            setQuery(event.target.value);
          }}
        />
        <Button
          type="submit"
          className="h-11"
          disabled={query.trim().length < 2}
        >
          搜索
        </Button>
      </form>
      {notice && (
        <p role="status" className="text-sm text-muted-foreground">
          {notice}
        </p>
      )}
      {results.map((city) => (
        <Button
          type="button"
          variant="outline"
          key={city.id}
          className="h-11 min-w-0 justify-start"
          onClick={() => {
            reset();
            setQuery("");
            onChange({ city });
          }}
        >
          <span className="truncate">{location(city)}</span>
        </Button>
      ))}
      <small className="text-muted-foreground">
        天气数据由 Open-Meteo 提供 · 地名来自 GeoNames
      </small>
    </div>
  );
}
