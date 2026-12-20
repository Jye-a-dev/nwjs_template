import { useCallback, useEffect, useState } from 'react';
import { Activity, Cpu, HardDrive, RefreshCw, Send, ShieldCheck } from 'lucide-react';
import { cn } from '@/renderer/utils/cn';
import { systemInfoIpc } from '../ipc/system-info.ipc';
import { PingFormSchema } from '../schemas/system-info.schema';
import { computeSystemHealth } from '../services/system-info.service';
import type { PingResponse, SystemInfoResponse } from '../types/system-info.types';

export function SystemDashboard() {
  const [info, setInfo] = useState<SystemInfoResponse | null>(null);
  const [pingResult, setPingResult] = useState<PingResponse | null>(null);
  const [pingMessage, setPingMessage] = useState('hello-nwjs');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pinging, setPinging] = useState(false);

  const loadSystemInfo = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await systemInfoIpc.fetchSystemInfo();
      setInfo(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể đọc thông tin hệ thống');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    systemInfoIpc
      .fetchSystemInfo()
      .then((data) => {
        if (active) {
          setInfo(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Không thể đọc thông tin hệ thống');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handlePing = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsed = PingFormSchema.safeParse({ message: pingMessage });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Dữ liệu không hợp lệ');
      return;
    }

    setPinging(true);
    try {
      const response = await systemInfoIpc.sendPing(parsed.data.message);
      setPingResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gửi ping thất bại');
    } finally {
      setPinging(false);
    }
  };

  const health = info ? computeSystemHealth(info) : null;

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-sky-400 uppercase">
            <ShieldCheck className="h-4 w-4" />
            <span>Zod-Validated IPC Bridge</span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-slate-100">
            {info?.appName ?? 'NW.js Desktop Template'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Runtime:{' '}
            <span
              className={cn(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                health?.isDesktopRuntime
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-amber-500/15 text-amber-300',
              )}
            >
              {info?.runtime ?? 'loading'}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadSystemInfo()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
        >
          <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          <span>Làm mới</span>
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <article className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Cpu className="h-4 w-4 text-sky-400" />
            <span>Nền tảng & CPU</span>
          </div>
          <p className="mt-3 text-lg font-semibold text-slate-100">
            {info ? `${info.platform} (${info.arch})` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {info ? `${info.cpus} cores · ${info.hostname}` : 'Đang tải...'}
          </p>
        </article>

        <article className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <HardDrive className="h-4 w-4 text-indigo-400" />
            <span>Bộ nhớ RAM</span>
          </div>
          <p className="mt-3 text-lg font-semibold text-slate-100">
            {info && info.totalMemoryMb > 0
              ? `${health?.memoryUsagePercent ?? 0}% đang dùng`
              : 'N/A'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {info && info.totalMemoryMb > 0
              ? `Trống ${info.freeMemoryMb} / ${info.totalMemoryMb} MB`
              : 'Chỉ khả dụng trong NW.js runtime'}
          </p>
        </article>

        <article className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Activity className="h-4 w-4 text-emerald-400" />
            <span>Phiên bản Runtime</span>
          </div>
          <p className="mt-3 text-lg font-semibold text-slate-100">
            {info ? `Node ${info.nodeVersion}` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {info ? `NW.js ${info.nwVersion} · Uptime ${info.uptimeSeconds}s` : 'Đang tải...'}
          </p>
        </article>
      </div>

      <form
        onSubmit={(e) => void handlePing(e)}
        className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:flex-row sm:items-center"
      >
        <input
          type="text"
          value={pingMessage}
          onChange={(e) => setPingMessage(e.target.value)}
          placeholder="Nhập thông điệp gửi qua IPC Bridge..."
          className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500"
        />
        <button
          type="submit"
          disabled={pinging}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          <span>{pinging ? 'Đang gửi...' : 'Gửi Ping IPC'}</span>
        </button>
      </form>

      {pingResult && (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          <p className="font-medium">{pingResult.reply}</p>
          <p className="mt-1 text-xs text-emerald-300/80">
            Timestamp: {pingResult.timestamp} · Runtime: {pingResult.runtime}
          </p>
        </div>
      )}
    </section>
  );
}
