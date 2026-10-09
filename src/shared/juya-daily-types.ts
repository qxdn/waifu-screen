/** 橘鸦 AI 早报中用于面板展示的单条新闻。 */
export interface JuyaDailyItem {
	index: number;
	title: string;
	summary: string;
	url?: string;
}

/** 最新一期橘鸦 AI 早报的摘要数据。 */
export interface JuyaDailyIssue {
	date: string;
	publishedAt: string;
	issueUrl: string;
	items: JuyaDailyItem[];
}
