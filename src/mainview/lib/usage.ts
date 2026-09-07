import type { UsageData } from "@/lib/types";

export async function getUsage(): Promise<UsageData> {
	const jitter = (base: number) => Math.round(base * (0.8 + Math.random() * 0.4));
	const week: UsageData["week"] = [];
	for (let i = 6; i >= 0; i -= 1) {
		const date = new Date();
		date.setDate(date.getDate() - i);
		week.push({ date: date.toISOString().slice(0, 10), total: jitter(120_000) });
	}
	const input = jitter(150_000);
	const output = jitter(45_000);
	return {
		updatedAt: new Date().toISOString(),
		mock: true,
		today: {
			input,
			output,
			total: input + output,
			sessions: 1 + Math.floor(Math.random() * 6),
		},
		week,
		byModel: [
			{ model: "kimi-k2", total: jitter(320_000) },
			{ model: "claude-sonnet-4", total: jitter(180_000) },
			{ model: "gpt-5", total: jitter(90_000) },
		],
	};
}
