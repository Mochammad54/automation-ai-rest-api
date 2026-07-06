import { getChannelTarget } from "../../channel-state.js";
import { createLogger } from "../../logger.js";

const log = createLogger("mcp-config");

export function playwrightMcpEnv(
  wsHost: string,
  wsPort: number,
  channelId?: string
): Record<string, string> {
  const env: Record<string, string> = {
    PA_WS_SERVER: wsHost,
    PA_WS_PORT: String(wsPort),
    PLAYWRIGHT_HEADLESS: "false",
  };
  if (channelId) {
    env.CHANNEL_ID = channelId;
    const target = getChannelTarget(channelId);
    if (target?.cdpUrl) {
      env.PLAYWRIGHT_CDP_URL = target.cdpUrl;
      log.info(`Channel ${channelId} → CDP ${target.cdpUrl} (${target.targetName})`);
    } else {
      log.warn(
        `Channel ${channelId} tanpa target CDP — agent akan buka Chromium baru. Launch Electron di tab Targets dulu.`
      );
    }
    if (target?.baseUrl) env.PLAYWRIGHT_BASE_URL = target.baseUrl;
    if (target?.recordVideo) {
      env.PLAYWRIGHT_RECORD_VIDEO = "true";
      if (target.videoDir) env.PLAYWRIGHT_VIDEO_DIR = target.videoDir;
      if (target.windowTitle) env.PLAYWRIGHT_RECORD_WINDOW_TITLE = target.windowTitle;
    }
  }
  return env;
}

export function buildCursorMcpServers(opts: {
  command: string;
  args: string[];
  wsHost: string;
  wsPort: number;
  channelId?: string;
}) {
  return {
    playwright: {
      command: opts.command,
      args: opts.args,
      env: playwrightMcpEnv(opts.wsHost, opts.wsPort, opts.channelId),
    },
  };
}
