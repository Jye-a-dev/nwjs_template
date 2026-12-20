import type { SystemHealthSummary, SystemInfoResponse } from '../types/system-info.types';

export function computeSystemHealth(info: SystemInfoResponse): SystemHealthSummary {
  const usedMb = Math.max(0, info.totalMemoryMb - info.freeMemoryMb);
  const memoryUsagePercent =
    info.totalMemoryMb > 0 ? Math.round((usedMb / info.totalMemoryMb) * 100) : 0;

  return {
    memoryUsagePercent,
    isDesktopRuntime: info.runtime === 'nwjs',
  };
}
