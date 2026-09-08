/** Token usage data contract. */
export interface UsageData {
	updatedAt: string;
	today: {
		input: number;
		output: number;
		total: number;
		sessions: number;
	};
	week: { date: string; total: number }[];
	byAgent: { agent: string; input: number; output: number; total: number; sessions: number }[];
	byModel: { model: string; input: number; output: number; total: number }[];
}

export interface UsageRecord {
	agent: string;
	model: string;
	timestamp: string;
	input: number;
	output: number;
	total: number;
	sessionId?: string;
}
