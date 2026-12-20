import { ipcBridge } from '@/renderer/lib/ipc-bridge';
import type { PingResponse, SystemInfoResponse } from '../types/system-info.types';

export const systemInfoIpc = {
  fetchSystemInfo: (): Promise<SystemInfoResponse> =>
    ipcBridge.getSystemInfo({ includeAppMeta: true }),

  sendPing: (message: string): Promise<PingResponse> => ipcBridge.ping({ message }),
};
