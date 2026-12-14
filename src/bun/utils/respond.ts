import { INVALID_TRACEID, trace } from "@opentelemetry/api";
import { ErrorCodes } from "../../shared/constants/error-code.ts";
import type { BaseResponse } from "../../shared/types/response.ts";

function traceId() {
  return trace.getActiveSpan()?.spanContext().traceId ?? INVALID_TRACEID;
}

export function success<T>(data: T): BaseResponse<T> {
  return {
    success: true,
    data,
    errorCode: null,
    errorMessage: null,
    traceId: traceId(),
  };
}

export function fail(error: unknown): BaseResponse<never> {
  const known = Object.values(ErrorCodes).find((item) => item === error);
  const { code, desc } = known ?? ErrorCodes.INTERNAL_ERROR;
  return {
    success: false,
    data: null,
    errorCode: code,
    errorMessage: desc,
    traceId: traceId(),
  };
}
