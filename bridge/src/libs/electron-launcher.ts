import { spawn, type ChildProcess } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { createLogger } from "./logger.js";
import { resolveRecordingsDir } from "./paths.js";

const logger = createLogger("electron-launcher");

/** Port CDP default untuk Electron/Chromium remote debugging. */
export const DEFAULT_CDP_PORT = 9222;

/** ID target generik (bukan preset aplikasi tertentu). */
export const DEFAULT_TARGET_ID = "electron";

export const DEFAULT_TARGET_NAME = "Electron App";

const processes = new Map<string, ChildProcess>();

export function getCdpUrl(port: number): string {
  return `http://127.0.0.1:${port}`;
}

export async function checkCdpAvailable(port: number): Promise<boolean> {
  try {
    const res = await fetch(getCdpUrl(port) + "/json/version", {
      signal: AbortSignal.timeout(2000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function launchElectronApp(opts: {
  targetId: string;
  exePath: string;
  cdpPort: number;
  channel: string;
  videoDir?: string;
}): Promise<{ pid: number; cdpUrl: string; alreadyRunning: boolean }> {
  const cdpUrl = getCdpUrl(opts.cdpPort);

  if (await checkCdpAvailable(opts.cdpPort)) {
    logger.info(`CDP already available on port ${opts.cdpPort}`);
    return { pid: 0, cdpUrl, alreadyRunning: true };
  }

  if (!opts.exePath.trim()) {
    throw new Error("Path executable belum diisi");
  }

  const key = `${opts.channel}:${opts.targetId}`;
  const existing = processes.get(key);
  if (existing && !existing.killed) {
    existing.kill();
    processes.delete(key);
  }

  if (opts.videoDir) {
    await mkdir(opts.videoDir, { recursive: true });
  }

  const child = spawn(opts.exePath, [`--remote-debugging-port=${opts.cdpPort}`], {
    detached: false,
    stdio: "ignore",
    windowsHide: false,
  });

  processes.set(key, child);
  logger.info(`Launched ${opts.exePath} on CDP port ${opts.cdpPort}`);

  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 500));
    if (await checkCdpAvailable(opts.cdpPort)) {
      return { pid: child.pid ?? 0, cdpUrl, alreadyRunning: false };
    }
  }

  throw new Error(
    `Electron launched but CDP port ${opts.cdpPort} not responding. Pastikan app berbasis Chromium/Electron.`
  );
}

export function stopElectronApp(channel: string, targetId: string): boolean {
  const key = `${channel}:${targetId}`;
  const proc = processes.get(key);
  if (!proc || proc.killed) return false;
  proc.kill();
  processes.delete(key);
  return true;
}

export function defaultVideoDir(channel: string): string {
  return resolveRecordingsDir(channel);
}
