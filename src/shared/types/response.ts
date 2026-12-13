import { z } from "zod";

const failure = z.strictObject({
  data: z.null(),
  errorCode: z.string(),
  errorMessage: z.string().min(1),
  traceId: z.string(),
  success: z.literal(false),
});

export function createResponseSchema<T extends z.ZodType>(data: T) {
  return z.discriminatedUnion("success", [
    z.strictObject({
      data,
      errorCode: z.null(),
      errorMessage: z.null(),
      traceId: z.string(),
      success: z.literal(true),
    }),
    failure,
  ]);
}

export type BaseResponse<T> = z.infer<
  ReturnType<typeof createResponseSchema<z.ZodType<T>>>
>;
