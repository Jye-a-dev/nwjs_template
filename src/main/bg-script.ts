import { handleGetSystemInfo, handlePing } from './services/system.service.js';
import type { NwBridgeApi } from '../shared/ipc-contracts.js';

/**
 * Registers the single typed IPC bridge in the NW.js background Node context.
 * Renderer code communicates exclusively through src/renderer/lib/ipc-bridge.ts.
 */
const bridge: NwBridgeApi = {
  ping: (payload: unknown) => handlePing(payload),
  getSystemInfo: (payload: unknown) => handleGetSystemInfo(payload),
};

globalThis.__NW_BRIDGE__ = bridge;
