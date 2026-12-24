import { z } from "zod";

const percent = z.number().min(0).max(100).nullable();
const bytesPerSecond = z.number().nonnegative().nullable();

/** 一秒一帧。未取得的值用 null 表示，和真实的零负载、零流量区分。 */
export const systemSample = z.strictObject({
  time: z.number().int(),
  cpu: percent,
  ram: percent,
  download: bytesPerSecond,
  upload: bytesPerSecond,
});

export type SystemSample = z.infer<typeof systemSample>;
