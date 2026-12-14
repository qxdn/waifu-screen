import { SpanKind, SpanStatusCode, trace } from "@opentelemetry/api";
import type { BaseResponse } from "../../shared/types/response.ts";
import { fail } from "./respond.ts";

export function traceRequest<T>(name: string, handle: () => BaseResponse<T>) {
  return trace
    .getTracer("waifu-screen")
    .startActiveSpan(name, { kind: SpanKind.SERVER }, (span) => {
      try {
        const result = handle();
        if (!result.success) span.setStatus({ code: SpanStatusCode.ERROR });
        return result;
      } catch (error) {
        span.setStatus({ code: SpanStatusCode.ERROR });
        console.error("RPC 调用失败", name, span.spanContext().traceId, error);
        return fail(error);
      } finally {
        span.end();
      }
    });
}
