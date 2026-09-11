/** Harness panel 专用的 agent 用量摘要。 */
export interface HarnessAgentUsage {
	name: string;
	input: number;
	output: number;
	cacheRead: number;
	tokens: number;
	sessions: number;
}

/** Harness usage panel 的独立 RPC 数据契约。 */
export interface HarnessUsageData {
	updatedAt: string;
	agents: HarnessAgentUsage[];
	totalTokens: number;
	totalSessions: number;
	cachePercentage: number;
}
