import { z } from 'zod';

export const PingRequestSchema = z.object({
  message: z.string().min(1).max(120),
});

export const PingResponseSchema = z.object({
  reply: z.string(),
  timestamp: z.string(),
  runtime: z.enum(['nwjs', 'browser-preview']),
});

export const SystemInfoRequestSchema = z.object({
  includeAppMeta: z.boolean().default(true),
});

export const SystemInfoResponseSchema = z.object({
  platform: z.string(),
  arch: z.string(),
  hostname: z.string(),
  nodeVersion: z.string(),
  nwVersion: z.string(),
  cpus: z.number().int().nonnegative(),
  totalMemoryMb: z.number().int().nonnegative(),
  freeMemoryMb: z.number().int().nonnegative(),
  uptimeSeconds: z.number().int().nonnegative(),
  appName: z.string(),
  runtime: z.enum(['nwjs', 'browser-preview']),
});

export type PingRequest = z.infer<typeof PingRequestSchema>;
export type PingResponse = z.infer<typeof PingResponseSchema>;
export type SystemInfoRequest = z.infer<typeof SystemInfoRequestSchema>;
export type SystemInfoResponse = z.infer<typeof SystemInfoResponseSchema>;

export interface NwBridgeApi {
  ping: (payload: unknown) => Promise<unknown>;
  getSystemInfo: (payload: unknown) => Promise<unknown>;
}

declare global {
  var __NW_BRIDGE__: NwBridgeApi | undefined;
}
