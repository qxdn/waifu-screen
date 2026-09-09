/** 单个模型的 Token 用量汇总。 */
export interface ModelUsage {
	model: string;
	input: number;
	output: number;
	cacheRead: number;
	total: number;
}

/** 单个客户端及其模型的 Token 用量汇总。 */
export interface AgentUsage {
	agent: string;
	input: number;
	output: number;
	cacheRead: number;
	total: number;
	sessions: number;
	models: ModelUsage[];
}

/** Tokscale 用量面板使用的完整数据结构。 */
export interface UsageData {
	updatedAt: string;
	source: "tokscale";
	today: { input: number; output: number; cacheRead: number; total: number; sessions: number };
	week: { date: string; total: number }[];
	byAgent: AgentUsage[];
}
