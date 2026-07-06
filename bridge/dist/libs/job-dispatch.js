import { setChannelTarget } from './channel-state.js';
import { defaultVideoDir } from './electron-launcher.js';
import { createLogger } from './logger.js';
const log = createLogger('job-dispatch');
export function applyTargetToChannel(channel, target) {
    if (!target)
        return;
    const baseUrl = target.baseUrl?.trim() ?? '';
    const cdpUrl = target.cdpUrl?.trim() ?? '';
    if (!baseUrl && !cdpUrl)
        return;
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
export function dispatchToBridge(bridges, payload) {
    const cursorBridge = [...bridges.values()].find((b) => b.bridgeKind === 'cursor' && b.ws.readyState === b.ws.OPEN);
    if (!cursorBridge) {
        return { ok: false, error: 'Bridge Cursor offline — jalankan: pnpm run start:bridge-cursor' };
    }
    applyTargetToChannel(payload.channel, payload.target);
    cursorBridge.ws.send(JSON.stringify({
        type: 'user_prompt',
        id: payload.jobId,
        channel: payload.channel,
        bridgeId: cursorBridge.bridgeId,
        text: payload.text,
        mode: payload.mode ?? 'agent',
        model: payload.model,
    }));
    return { ok: true, bridgeId: cursorBridge.bridgeId };
}
