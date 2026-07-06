import { setChannelTarget } from './channel-state.js';
import { defaultVideoDir } from './electron-launcher.js';
import type { WebSocket } from 'ws';

type BridgeEntry = {
  ws: WebSocket;
  bridgeId: string;
  bridgeKind: string;
};
import { createLogger } from './logger.js';

const log = createLogger('job-dispatch');

export interface DispatchTarget {
  targetId?: string;
  targetName?: string;
  baseUrl?: string;
  cdpUrl?: string;
  recordVideo?: boolean;
  windowTitle?: string;
}

export interface DispatchJobPayload {
  jobId: string;
  channel: string;
  text: string;
  mode?: string;
  model?: string;
  target?: DispatchTarget;
}

export function applyTargetToChannel(channel: string, target?: DispatchTarget): void {
  if (!target) return;

  const baseUrl = target.baseUrl?.trim() ?? '';
  const cdpUrl = target.cdpUrl?.trim() ?? '';
  if (!baseUrl && !cdpUrl) return;

  setChannelTarget(channel, {
    targetId: target.targetId?.trim() || 'target',
    targetName: target.targetName?.trim() || 'Target',
    cdpUrl: cdpUrl || baseUrl,
    baseUrl: baseUrl || undefined,
    recordVideo: target.recordVideo === true,
    videoDir: target.recordVideo ? defaultVideoDir(channel) : undefined,
    windowTitle: target.windowTitle?.trim() || undefined,
  });

  log.info(`Channel ${channel} target → base=${baseUrl || '-'} cdp=${cdpUrl || '-'}`);
}

export function dispatchToBridge(
  bridges: Map<string, BridgeEntry>,
  payload: DispatchJobPayload
): { ok: boolean; error?: string; bridgeId?: string } {
  const cursorBridge = [...bridges.values()].find(
    (b) => b.bridgeKind === 'cursor' && b.ws.readyState === b.ws.OPEN
  );

  if (!cursorBridge) {
    return { ok: false, error: 'Bridge Cursor offline — jalankan: pnpm run start:bridge-cursor' };
  }

  applyTargetToChannel(payload.channel, payload.target);

  cursorBridge.ws.send(
    JSON.stringify({
      type: 'user_prompt',
      id: payload.jobId,
      channel: payload.channel,
      bridgeId: cursorBridge.bridgeId,
      text: payload.text,
      mode: payload.mode ?? 'agent',
      model: payload.model,
    })
  );

  return { ok: true, bridgeId: cursorBridge.bridgeId };
}
