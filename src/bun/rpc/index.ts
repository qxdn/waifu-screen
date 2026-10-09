import { defineElectrobunRPC, Utils } from "electrobun/main";
import type { AppRPC } from "../../shared/app-rpc";
import {
	ErrorCode,
	RPCError,
	errorResponse,
	successResponse,
} from "../../shared/rpc-response";
import type {
	AgentUsage,
	ModelUsage,
	UsageData,
} from "../../shared/usage-types";
import type {
	HarnessAgentUsage,
	HarnessUsageData,
} from "../../shared/harness-usage-types";

const TOKSCALE_COMMAND = ["tokscale", "graph", "--week", "--no-spinner"];

interface TokscaleTokens {
	input: number;
	output: number;
	cacheRead: number;
}

interface TokscaleClient {
	client: string;
	modelId: string;
	tokens: TokscaleTokens;
	messages: number;
}

interface TokscaleContribution {
	date: string;
	totals: { messages: number };
	tokenBreakdown: TokscaleTokens;
	clients: TokscaleClient[];
}

interface TokscaleGraph {
	generatedAt: string;
	contributions: TokscaleContribution[];
}

interface TokenAccumulator extends TokscaleTokens {
	total: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

function isNonNegativeNumber(value: unknown): value is number {
	return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isTokens(value: unknown): value is TokscaleTokens {
	return (
		isRecord(value) &&
		isNonNegativeNumber(value.input) &&
		isNonNegativeNumber(value.output) &&
		isNonNegativeNumber(value.cacheRead)
	);
}

function parseClient(value: unknown): TokscaleClient {
	if (
		!isRecord(value) ||
		typeof value.client !== "string" ||
		typeof value.modelId !== "string" ||
		!isTokens(value.tokens) ||
		!isNonNegativeNumber(value.messages)
	) {
		throw new Error("Tokscale client entry has an invalid shape");
	}

	return {
		client: value.client,
		modelId: value.modelId,
		tokens: value.tokens,
		messages: value.messages,
	};
}

function parseContribution(value: unknown): TokscaleContribution {
	if (
		!isRecord(value) ||
		typeof value.date !== "string" ||
		!isRecord(value.totals) ||
		!isNonNegativeNumber(value.totals.messages) ||
		!isTokens(value.tokenBreakdown) ||
		!Array.isArray(value.clients)
	) {
		throw new Error("Tokscale contribution has an invalid shape");
	}

	return {
		date: value.date,
		totals: { messages: value.totals.messages },
		tokenBreakdown: value.tokenBreakdown,
		clients: value.clients.map(parseClient),
	};
}

function parseGraph(value: unknown): TokscaleGraph {
	// Code security: 外部 CLI 输出必须经过运行时校验后才能进入应用契约。
	if (
		!isRecord(value) ||
		!isRecord(value.meta) ||
		typeof value.meta.generatedAt !== "string" ||
		!Array.isArray(value.contributions)
	) {
		throw new Error("Tokscale response has an invalid shape");
	}

	return {
		generatedAt: value.meta.generatedAt,
		contributions: value.contributions.map(parseContribution),
	};
}

async function readTokscaleGraph(): Promise<TokscaleGraph> {
	const startedAt = Date.now();
	// Code security: 命令及参数均为固定白名单，不接受 webview 输入。
	const child = Bun.spawn(TOKSCALE_COMMAND, {
		stdout: "pipe",
		stderr: "pipe",
	});
	const stdout = new Response(child.stdout).text();
	const stderr = new Response(child.stderr).text();
	const exitCode = await child.exited;
	const [output, errorOutput] = await Promise.all([stdout, stderr]);
	const durationMs = Date.now() - startedAt;

	if (exitCode !== 0) {
		console.error("[bun] Tokscale process failed", {
			exitCode,
			durationMs,
			stderr: errorOutput.trim(),
		});
		throw new RPCError(
			ErrorCode.TOKSCALE_ERROR,
			`Tokscale exited with code ${exitCode}`,
		);
	}

	console.log(`[bun] Tokscale completed in ${durationMs}ms`);
	const rawGraph: unknown = JSON.parse(output);
	return parseGraph(rawGraph);
}

function sumTokens(tokens: TokscaleTokens): number {
	return tokens.input + tokens.output + tokens.cacheRead;
}

function addTokens(target: TokenAccumulator, tokens: TokscaleTokens): void {
	target.input += tokens.input;
	target.output += tokens.output;
	target.cacheRead += tokens.cacheRead;
	target.total += sumTokens(tokens);
}

function createAgent(agent: string): AgentUsage {
	return {
		agent,
		input: 0,
		output: 0,
		cacheRead: 0,
		total: 0,
		sessions: 0,
		models: [],
	};
}

function getOrCreateModel(agent: AgentUsage, modelName: string): ModelUsage {
	const existing = agent.models.find((model) => model.model === modelName);
	if (existing) return existing;

	const model: ModelUsage = {
		model: modelName,
		input: 0,
		output: 0,
		cacheRead: 0,
		total: 0,
	};
	agent.models.push(model);
	return model;
}

function getLocalDateKey(date = new Date()): string {
	const parts = new Intl.DateTimeFormat("en-CA", {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).formatToParts(date);
	const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
	return `${values.year}-${values.month}-${values.day}`;
}

/** 将 Tokscale 的每日客户端/模型明细聚合为面板使用的数据结构。 */
function toUsageData(graph: TokscaleGraph): UsageData {
	const contributions = [...graph.contributions].sort((a, b) =>
		a.date.localeCompare(b.date),
	);
	const today = contributions.find((contribution) => contribution.date === getLocalDateKey());
	const agents = new Map<string, AgentUsage>();

	for (const contribution of contributions) {
		for (const client of contribution.clients) {
			const agent = agents.get(client.client) ?? createAgent(client.client);
			const model = getOrCreateModel(agent, client.modelId);
			addTokens(agent, client.tokens);
			addTokens(model, client.tokens);
			agent.sessions += client.messages;
			agents.set(client.client, agent);
		}
	}

	const todayTokens = today?.tokenBreakdown ?? {
		input: 0,
		output: 0,
		cacheRead: 0,
	};
	return {
		updatedAt: graph.generatedAt,
		source: "tokscale",
		today: {
			...todayTokens,
			total: sumTokens(todayTokens),
			sessions: today?.totals.messages ?? 0,
		},
		week: contributions.map((contribution) => ({
			date: contribution.date,
			total: sumTokens(contribution.tokenBreakdown),
		})),
		byAgent: [...agents.values()],
	};
}

/** 将相同的 Tokscale 图数据映射为第三面板的独立 Harness 契约。 */
function toHarnessUsageData(graph: TokscaleGraph): HarnessUsageData {
	const agents = new Map<string, HarnessAgentUsage>();
	let totalTokens = 0;
	let totalSessions = 0;
	let totalCacheRead = 0;

	for (const contribution of graph.contributions) {
		for (const client of contribution.clients) {
			const current = agents.get(client.client) ?? {
				name: client.client,
				input: 0,
				output: 0,
				cacheRead: 0,
				tokens: 0,
				sessions: 0,
			};
			const tokens = sumTokens(client.tokens);
			current.input += client.tokens.input;
			current.output += client.tokens.output;
			current.cacheRead += client.tokens.cacheRead;
			current.tokens += tokens;
			current.sessions += client.messages;
			agents.set(client.client, current);
			totalTokens += tokens;
			totalSessions += client.messages;
			totalCacheRead += client.tokens.cacheRead;
		}
	}

	return {
		updatedAt: graph.generatedAt,
		agents: [...agents.values()].sort((a, b) => b.tokens - a.tokens || a.name.localeCompare(b.name)),
		totalTokens,
		totalSessions,
		cachePercentage: totalTokens ? Math.round((totalCacheRead / totalTokens) * 100) : 0,
	};
}

/** 将未知异常统一包装为保留原始 cause 的 RPCError。 */
function toRPCError(error: unknown): RPCError {
	if (error instanceof RPCError) return error;
	if (error instanceof Error) {
		return new RPCError(ErrorCode.TOKSCALE_ERROR, error.message, error);
	}
	return new RPCError(ErrorCode.UNKNOWN_ERROR, "Unknown Tokscale error", error);
}

/**
 * rpc函数定义
 */
export const rpc = defineElectrobunRPC<AppRPC>("bun", {
	handlers: {
		requests: {
			openExternalUrl: ({ url }: { url: string }) => {
				try {
					const parsed = new URL(url);
					if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
						throw new Error("Only HTTP and HTTPS links can be opened");
					}
					return successResponse({ opened: Utils.openExternal(parsed.toString()) });
				} catch (error) {
					const rpcError = toRPCError(error);
					console.error("[bun] openExternalUrl failed", rpcError);
					return errorResponse(rpcError);
				}
			},
			getUsage: async () => {
				try {
					const graph = await readTokscaleGraph();
					return successResponse(toUsageData(graph));
				} catch (error) {
					const rpcError = toRPCError(error);
					console.error("[bun] getUsage failed", rpcError);
					return errorResponse(rpcError);
				}
			},
			getHarnessUsage: async () => {
				try {
					const graph = await readTokscaleGraph();
					return successResponse(toHarnessUsageData(graph));
				} catch (error) {
					const rpcError = toRPCError(error);
					console.error("[bun] getHarnessUsage failed", rpcError);
					return errorResponse(rpcError);
				}
			},
		},
	},
});
