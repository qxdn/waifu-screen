/** RPC 业务错误码。所有错误码使用纯数字字符串，便于跨进程稳定传输。 */
export const ErrorCode = {
	TOKSCALE_ERROR: "1000",
	UNKNOWN_ERROR: "9999",
} as const;

/** RPC 业务错误码的联合类型。 */
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

/**
 * RPC 业务错误。
 *
 * `cause` 保留底层异常及其堆栈，供 Bun 主进程日志排查；响应序列化时只会
 * 返回 errorCode 和 message，不会把内部堆栈暴露给 webview。
 */
export class RPCError extends Error {
	constructor(
		public readonly errorCode: ErrorCode,
		message: string,
		public readonly cause?: unknown,
	) {
		super(message);
		this.name = "RPCError";
		// ES2021 没有标准 Error cause 输出，这里显式串联原始异常堆栈。
		if (cause instanceof Error && cause.stack) {
			this.stack = `${this.stack ?? `${this.name}: ${this.message}`}\nCaused by: ${cause.stack}`;
		}
	}
}

/** RPC 的统一响应结构；失败时 data 缺省，成功时错误字段缺省。 */
export interface RPCResponse<T> {
	success: boolean;
	errorCode?: ErrorCode;
	errorMessage?: string;
	data?: T;
}

/** 构造成功响应，并保留传入数据的具体类型。 */
export function successResponse<T>(data: T): RPCResponse<T> {
	return { success: true, data };
}

/** 将 RPCError 转为可安全跨进程传输的失败响应。 */
export function errorResponse(error: RPCError): RPCResponse<never> {
	return {
		success: false,
		errorCode: error.errorCode,
		errorMessage: error.message,
	};
}
