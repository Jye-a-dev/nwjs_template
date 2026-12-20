import {
  PingRequestSchema,
  PingResponseSchema,
  SystemInfoRequestSchema,
  SystemInfoResponseSchema,
  type PingRequest,
  type PingResponse,
  type SystemInfoRequest,
  type SystemInfoResponse,
} from '@/shared/ipc-contracts';

function getNwBridge() {
  return globalThis.__NW_BRIDGE__;
}

export const ipcBridge = {
  isNwRuntime(): boolean {
    return typeof getNwBridge() !== 'undefined';
  },

  async ping(payload: PingRequest): Promise<PingResponse> {
    const validatedInput = PingRequestSchema.parse(payload);
    const bridge = getNwBridge();

    if (bridge) {
      const raw = await bridge.ping(validatedInput);
      return PingResponseSchema.parse(raw);
    }

    return PingResponseSchema.parse({
      reply: `pong (browser preview): ${validatedInput.message}`,
      timestamp: new Date().toISOString(),
      runtime: 'browser-preview',
    });
  },

  async getSystemInfo(payload: Partial<SystemInfoRequest> = {}): Promise<SystemInfoResponse> {
    const validatedInput = SystemInfoRequestSchema.parse(payload);
    const bridge = getNwBridge();

    if (bridge) {
      const raw = await bridge.getSystemInfo(validatedInput);
      return SystemInfoResponseSchema.parse(raw);
    }

    return SystemInfoResponseSchema.parse({
      platform: navigator.platform || 'web',
      arch: 'wasm/browser',
      hostname: window.location.hostname || 'localhost',
      nodeVersion: 'N/A (Browser Preview)',
      nwVersion: 'N/A (Browser Preview)',
      cpus: navigator.hardwareConcurrency || 1,
      totalMemoryMb: 0,
      freeMemoryMb: 0,
      uptimeSeconds: Math.round(performance.now() / 1000),
      appName: 'NW.js Desktop Template',
      runtime: 'browser-preview',
    });
  },
};
