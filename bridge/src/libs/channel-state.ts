import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";

export interface ChannelTarget {
  targetId: string;
  targetName: string;
  cdpUrl: string;
  baseUrl?: string;
  recordVideo?: boolean;
  videoDir?: string;
  windowTitle?: string;
  pid?: number;
  updatedAt: number;
}

function storePath(): string {
  const dir = process.env.PA_CHANNEL_STORE ?? join(tmpdir(), "playwright-automation-mcp");
  return join(dir, "channels.json");
}

function loadAll(): Record<string, ChannelTarget> {
  const path = storePath();
  if (!existsSync(path)) return {};
  try {
    return JSON.parse(readFileSync(path, "utf8")) as Record<string, ChannelTarget>;
  } catch {
    return {};
  }
}

function saveAll(data: Record<string, ChannelTarget>): void {
  const path = storePath();
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(data, null, 2), "utf8");
}

export function setChannelTarget(channel: string, target: Omit<ChannelTarget, "updatedAt">): void {
  const all = loadAll();
  all[channel] = { ...target, updatedAt: Date.now() };
  saveAll(all);
}

export function getChannelTarget(channel: string): ChannelTarget | undefined {
  return loadAll()[channel];
}

export function clearChannelTarget(channel: string): void {
  const all = loadAll();
  delete all[channel];
  saveAll(all);
}
