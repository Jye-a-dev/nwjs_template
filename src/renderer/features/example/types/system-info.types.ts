export type {
  PingRequest,
  PingResponse,
  SystemInfoRequest,
  SystemInfoResponse,
} from '@/shared/ipc-contracts';

export interface SystemHealthSummary {
  memoryUsagePercent: number;
  isDesktopRuntime: boolean;
}
