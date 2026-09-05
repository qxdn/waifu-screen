/** Token 用量数据契约（见 docs/architecture.md） */
export interface UsageData {
  /** ISO 8601 时间戳 */
  updatedAt: string;
  /** 是否为 mock 演示数据 */
  mock: boolean;
  today: {
    input: number;
    output: number;
    total: number;
    sessions: number;
  };
  /** 近 7 日，按日期升序 */
  week: { date: string; total: number }[];
  byModel: { model: string; total: number }[];
}

/** public/images.js 注入的全局图片清单 */
declare global {
  interface Window {
    WAIFU_IMAGES?: string[];
  }
}

export {};
