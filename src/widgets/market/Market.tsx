import { useCallback, useEffect, useState } from "react";
import { WidgetCarousel } from "../core/WidgetCarousel";
import type { WidgetProps } from "../core/types";
import type { MarketSettings } from "./widget";
import { fetchQuote, type ChartMode, type Quote } from "./quotes";
import { Chart } from "./Chart";

function signed(value: number) {
  return (value > 0 ? "+" : "") + value.toFixed(2);
}

/** 每张卡片只保留自己最近一次成功的报价和图表。 */
function Quotation({
  symbol,
  active,
  mode,
}: {
  symbol: string;
  active: boolean;
  mode: ChartMode;
}) {
  const [quote, setQuote] = useState<Quote>();
  const ticker = quote?.ticker;
  const loaded = !!(mode === "line" ? quote?.points : quote?.candles);

  const refresh = useCallback(
    (signal: AbortSignal) => {
      fetchQuote(symbol, signal, mode, ticker)
        .then((next) => {
          if (!signal.aborted) setQuote(next);
        })
        .catch(() => null);
    },
    [symbol, mode, ticker],
  );

  // 只预取还没加载的图表，滑动不打断请求。
  useEffect(() => {
    if (loaded) return;
    const task = new AbortController();
    refresh(task.signal);
    return () => task.abort();
  }, [loaded, refresh]);

  // 仅当前页每 20 秒刷新一次，失败时继续显示上次的报价。
  useEffect(() => {
    if (!active) return;
    const task = new AbortController();
    const timer = window.setInterval(() => refresh(task.signal), 20_000);
    return () => {
      clearInterval(timer);
      task.abort();
    };
  }, [active, refresh]);

  const change = quote?.change ?? 0;
  const tone =
    change > 0
      ? "text-rose-600"
      : change < 0
        ? "text-emerald-700"
        : "text-muted-foreground";
  return (
    <div className="grid min-h-0 min-w-0 grid-cols-1 grid-rows-[auto_auto_minmax(0,1fr)] gap-[2.6cqh] px-[4.5cqw] pt-[4cqh] pb-[10cqh] text-left text-[length:min(4.4cqw,10cqh)]">
      <div className="flex min-w-0 items-center gap-[1.7cqw]">
        <span className="truncate font-bold">{quote?.name ?? symbol}</span>
        {quote && (
          <span className="min-w-0 truncate text-[.72em] font-medium text-muted-foreground">
            {symbol}
          </span>
        )}
      </div>
      <div
        role="group"
        aria-label={quote ? "最新价、涨跌额、涨跌幅" : "最新价"}
        className={
          "flex items-baseline gap-[1.7cqw] font-semibold leading-none " + tone
        }
      >
        <span className="text-[1.86em]">
          {quote ? quote.price.toFixed(2) : "—"}
        </span>
        {quote && (
          <>
            <span className="text-[.8em] font-medium">
              {signed(quote.change)}
            </span>
            <span className="ml-auto self-center text-[1.28em]">
              {signed(quote.percent)}%
            </span>
          </>
        )}
      </div>
      <div className={"min-h-0 py-[1cqh] " + tone}>
        {quote && <Chart quote={quote} />}
      </div>
    </div>
  );
}

export default function Market({
  settings: { symbols, mode },
}: WidgetProps<MarketSettings>) {
  const [index, setIndex] = useState(0);
  return (
    <WidgetCarousel label="自选行情" loop onSelect={setIndex}>
      {symbols.map((symbol, i) => (
        <Quotation
          key={symbol}
          symbol={symbol}
          active={i === index}
          mode={mode}
        />
      ))}
    </WidgetCarousel>
  );
}
