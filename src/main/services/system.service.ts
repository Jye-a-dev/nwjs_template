import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  PingRequestSchema,
  PingResponseSchema,
  SystemInfoRequestSchema,
  SystemInfoResponseSchema,
  type PingResponse,
  type SystemInfoResponse,
} from '../../shared/ipc-contracts.js';

interface NwProcessVersions extends NodeJS.ProcessVersions {
  nw?: string;
}

function readPackageAppName(): string {
  try {
    const pkgPath = path.resolve(process.cwd(), 'package.json');
    const raw = fs.readFileSync(pkgPath, 'utf-8');
    const parsed = JSON.parse(raw) as { window?: { title?: string }; name?: string };
    return parsed.window?.title ?? parsed.name ?? 'NW.js Desktop Template';
  } catch {
    return 'NW.js Desktop Template';
  }
}

export async function handlePing(rawPayload: unknown): Promise<PingResponse> {
  const { message } = PingRequestSchema.parse(rawPayload);

  return PingResponseSchema.parse({
    reply: `pong: ${message}`,
    timestamp: new Date().toISOString(),
    runtime: 'nwjs',
  });
}

export async function handleGetSystemInfo(rawPayload: unknown): Promise<SystemInfoResponse> {
  const { includeAppMeta } = SystemInfoRequestSchema.parse(rawPayload ?? {});
  const versions = process.versions as NwProcessVersions;

  return SystemInfoResponseSchema.parse({
    platform: os.platform(),
    arch: os.arch(),
    hostname: os.hostname(),
    nodeVersion: process.version,
    nwVersion: versions.nw ?? 'unknown',
    cpus: os.cpus().length,
    totalMemoryMb: Math.round(os.totalmem() / (1024 * 1024)),
    freeMemoryMb: Math.round(os.freemem() / (1024 * 1024)),
    uptimeSeconds: Math.round(os.uptime()),
    appName: includeAppMeta ? readPackageAppName() : 'NW.js App',
    runtime: 'nwjs',
  });
}
