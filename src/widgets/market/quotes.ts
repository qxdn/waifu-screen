import { z } from "zod";

/** 自选代码统一大小写，不限制市场和位数，也不补零。 */
export const symbolSchema = z.string().trim().min(1).toUpperCase();

export type ChartMode = "line" | "candle";

/** 腾讯的分钟 K 线接口只覆盖沪深，其他市场使用日 K。 */
function candlePeriod(symbol: string) {
  return symbol.startsWith("SH") || symbol.startsWith("SZ") ? "m5" : "day";
}

/** 期货等品种可能出现零价或负价，现价、分时和 K 线都只要求价格是有限数值。 */
const priceSchema = z.number();

/** 空字符串和 null 代表缺失，直接用 Number 转换会把它们误当成零价。 */
function parsePrice(value: unknown): number {
  if (typeof value === "number") return value;
  return typeof value === "string" && value.trim() ? Number(value) : NaN;
}

const candleSchema = z.object({
  open: priceSchema,
  close: priceSchema,
  high: priceSchema,
  low: priceSchema,
});

/** 校验接口返回的行情，避免无效数据覆盖上次报价。 */
const quoteSchema = z.object({
  name: z.string().min(1),
  ticker: z.string().optional(),
  price: priceSchema,
  change: z.number(),
  percent: z.number(),
  // 每次只返回请求的图表，走势数据无效时仍保留报价。
  points: z
    .array(z.object({ price: priceSchema }))
    .catch([])
    .optional(),
  candles: z.array(candleSchema).catch([]).optional(),
});

export type Quote = z.output<typeof quoteSchema>;

/** 分时数据每行是「时间 价格 …」，图表按数组顺序绘制第二列的价格。 */
function intraday(rows: unknown): Quote["points"] {
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => {
    const [, price] = String(row).split(" ");
    return { price: parsePrice(price) };
  });
}

/** 腾讯 K 线每行依次为时间、开盘、收盘、最高、最低，后面是成交量等字段。 */
function candles(rows: unknown): Quote["candles"] {
  if (!Array.isArray(rows)) return [];
  return rows.slice(-64).map((row) => ({
    open: parsePrice(row?.[1]),
    close: parsePrice(row?.[2]),
    high: parsePrice(row?.[3]),
    low: parsePrice(row?.[4]),
  }));
}

/** data 包含图表数据，data.qt[id] 是按固定下标排列的当前报价。 */
async function requestSeries(
  id: string,
  period: "line" | "m5" | "day",
  signal: AbortSignal,
) {
  const code = encodeURIComponent(id);
  const url =
    period === "line"
      ? `https://web.ifzq.gtimg.cn/appstock/app/minute/query?code=${code}`
      : period === "m5"
        ? `https://ifzq.gtimg.cn/appstock/app/kline/mkline?param=${code},m5,,64`
        : `https://web.ifzq.gtimg.cn/appstock/app/fqkline/get?param=${code},day,,,64,qfq`;
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("行情请求失败");
  const data = (await response.json()).data?.[id];
  const q = data?.qt?.[id];
  if (!Array.isArray(q)) throw new Error("报价不可用");
  return { data, q };
}

/** 分时和 K 线接口都带有当前报价，只请求已设置的图表。 */
export async function fetchQuote(
  symbol: string,
  signal: AbortSignal,
  mode: ChartMode = "line",
  ticker?: string,
): Promise<Quote> {
  const market = symbol.slice(0, 2).toLowerCase();
  const period = mode === "line" ? "line" : candlePeriod(symbol);
  // 复用上次报价中带后缀的美股代码，避免每次请求日 K 都要补查。
  const usDaily = market === "us" && period === "day";
  const id = market + (usDaily && ticker ? ticker : symbol.slice(2));
  let { data, q } = await requestSeries(id, period, signal);
  // 美股首次直接打开日 K 时，用返回的完整代码（如 AAPL.OQ）补取历史行情。
  if (usDaily && q[2] && id !== market + q[2]) {
    const history = await requestSeries(market + q[2], period, signal).catch(
      () => null,
    );
    if (history) ({ data, q } = history);
  }

  // q[3] 为现价，q[4] 为昨收价。接口返回的涨跌额和涨跌幅都可能是数字 0。
  const price = parsePrice(q[3]);
  const previousClose = parsePrice(q[4]);
  const change =
    q[31] == null || q[31] === "" ? price - previousClose : Number(q[31]);
  // q[32] 已经是百分数。昨收为零时无法补算，交给调用方保留上次报价。
  const hasPercent = q[32] != null && q[32] !== "";
  if (!hasPercent && previousClose === 0) throw new Error("涨跌幅不可用");

  return quoteSchema.parse({
    name: q[1],
    ticker: q[2],
    price,
    change,
    percent: hasPercent ? Number(q[32]) : (change / previousClose) * 100,
    ...(period === "line"
      ? { points: intraday(data.data?.data) }
      : { candles: candles(data[period] ?? data.qfqday) }),
  });
}
