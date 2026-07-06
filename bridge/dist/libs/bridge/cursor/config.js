import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolvePlaywrightMcpPath } from "../shared/package-path.js";
function resolveBridgeCwd() {
    if (process.env.PA_BRIDGE_CWD)
        return process.env.PA_BRIDGE_CWD;
    const dir = join(tmpdir(), "playwright-automation-mcp-bridge");
    mkdirSync(dir, { recursive: true });
    return dir;
}
function resolveWsUrl() {
    const host = process.env.PA_WS_SERVER ?? "localhost";
    const port = process.env.PA_WS_PORT ?? "3060";
    const useTls = process.env.PA_WS_TLS === "1" || process.env.PA_WS_TLS === "true";
    return `${useTls ? "wss" : "ws"}://${host}:${port}`;
}
let cursorApiKey = process.env.CURSOR_API_KEY ?? "";
export function setCursorApiKey(key) {
    cursorApiKey = key;
}
export default {
    get cursorApiKey() {
        return cursorApiKey;
    },
    playwrightMcpPath: resolvePlaywrightMcpPath(),
    playwrightMcpCommand: process.env.PA_MCP_COMMAND ?? "node",
    wsHost: process.env.PA_WS_SERVER ?? "localhost",
    wsPort: Number(process.env.PA_WS_PORT ?? "3060"),
    wsUrl: resolveWsUrl(),
    bridgeCwd: resolveBridgeCwd(),
    maxConcurrentPerChannel: Number(process.env.PA_BRIDGE_MAX_CONCURRENT ?? "1"),
    jobTimeoutMs: Number(process.env.PA_BRIDGE_JOB_TIMEOUT_MS ?? "600000"),
    modelId: process.env.PA_BRIDGE_MODEL ?? "auto",
};
