import { SpanKind, SpanStatusCode, trace } from "@opentelemetry/api";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import {
  BatchSpanProcessor,
  NodeTracerProvider,
  SimpleSpanProcessor,
  type SpanProcessor,
} from "@opentelemetry/sdk-trace-node";

export function startTracing() {
  const spanProcessors: SpanProcessor[] = [];
  if (process.env.WAIFU_TRACE === "1") {
    spanProcessors.push(
      new SimpleSpanProcessor({
        export(spans, done) {
          for (const span of spans) {
            const { traceId, spanId } = span.spanContext();
            const [seconds, nanos] = span.duration;
            console.error(
              JSON.stringify({
                name: span.name,
                traceId,
                spanId,
                durationMs: seconds * 1000 + nanos / 1e6,
                status: span.status.code,
                ...span.attributes,
              }),
            );
          }
          done({ code: 0 });
        },
        async shutdown() {},
      }),
    );
  }
  const url = process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;
  if (url) {
    spanProcessors.push(new BatchSpanProcessor(new OTLPTraceExporter({ url })));
  }
  const provider = new NodeTracerProvider({ spanProcessors });
  provider.register();
  return provider;
}

export function traceRequest<T>(
  name: string,
  handle: (traceId: string) => T & { success: boolean },
) {
  return trace
    .getTracer("waifu-screen")
    .startActiveSpan(name, { kind: SpanKind.SERVER }, (span) => {
      try {
        const result = handle(span.spanContext().traceId);
        if (!result.success) span.setStatus({ code: SpanStatusCode.ERROR });
        return result;
      } catch (error) {
        span.setStatus({ code: SpanStatusCode.ERROR });
        throw error;
      } finally {
        span.end();
      }
    });
}
