export const ErrorCodes = {
  INVALID_REQUEST: { code: "10001", desc: "请求参数不合法" },
  INTERNAL_ERROR: { code: "40001", desc: "未知错误" },
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];
