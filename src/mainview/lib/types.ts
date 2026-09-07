/** Token usage data contract. */
export interface UsageData {
	updatedAt: string;
	mock: boolean;
	today: {
		input: number;
		output: number;
		total: number;
		sessions: number;
	};
	week: { date: string; total: number }[];
	byModel: { model: string; total: number }[];
}
