#!/usr/bin/env node
import './load-env.js';
import { randomBytes } from "node:crypto";
import { createReadStream, existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { createLogger } from "./libs/logger.js";
import { syncJobToRest } from "./libs/rest-sync.js";
import { dispatchToBridge } from "./libs/job-dispatch.js";
import { createServer } from "http";
import { WebSocketServer } from "ws";
import { setChannelTarget, getChannelTarget } from "./libs/channel-state.js";
import { launchElectronApp, checkCdpAvailable, defaultVideoDir, stopElectronApp, DEFAULT_CDP_PORT, DEFAULT_TARGET_ID, DEFAULT_TARGET_NAME, } from "./libs/electron-launcher.js";
import { resolveElectronWindowTitle } from "./libs/window-title.js";
import { resolveWebDistPath } from "./libs/bridge/shared/package-path.js";
const logger = createLogger("socket");
const port = Number(process.env.PA_WS_PORT ?? "3060");
const host = process.env.PA_WS_HOST ?? "0.0.0.0";
const channels = new Map();
const BRIDGE_OFFLINE_MESSAGE = "AI bridge offline. Jalankan: npm run start:bridge-cursor (dan isi CURSOR_API_KEY di tab Agent).";
const BRIDGE_NOT_FOUND_MESSAGE = "Selected bridge is offline or not found.";
const BRIDGE_LABELS = {
    cursor: "Cursor",
    openrouter: "OpenRouter",
    ollama: "Ollama",
};
const socketMeta = new WeakMap();
const bridges = new Map();
function normalizeBridgeKind(kind) {
    if (kind === "openrouter" || kind === "sca")
        return "openrouter";
    if (kind === "ollama")
        return "ollama";
    return "cursor";
}
function parseOllamaCredentials(raw) {
    if (!raw || typeof raw !== "object")
        return null;
    const record = raw;
    const baseUrl = typeof record.baseUrl === "string" ? record.baseUrl.trim() : "";
    if (!baseUrl)
        return null;
    return {
        baseUrl,
        apiKey: typeof record.apiKey === "string" ? record.apiKey.trim() : "",
        model: typeof record.model === "string" ? record.model.trim() : "",
    };
}
function createBridgeId(kind) {
    return `${kind}-${randomBytes(4).toString("hex")}`;
}
function isBridgeAvailable() {
    return bridges.size > 0;
}
function bridgeSummaries() {
    return [...bridges.values()].map((entry) => ({
        bridgeId: entry.bridgeId,
        bridgeKind: entry.bridgeKind,
        bridgeLabel: entry.bridgeLabel,
    }));
}
function bridgeSnapshotPayload() {
    return [...bridges.values()].map((entry) => ({
        bridgeId: entry.bridgeId,
        bridgeKind: entry.bridgeKind,
        bridgeLabel: entry.bridgeLabel,
        defaultModel: entry.defaultModel,
        models: entry.models,
    }));
}
function broadcastToChannel(channelName, payload, except) {
    const channelClients = channels.get(channelName);
    if (!channelClients)
        return;
    const raw = JSON.stringify(payload);
    for (const client of channelClients) {
        if (client !== except && client.readyState === client.OPEN) {
            client.send(raw);
        }
    }
}
function broadcastToAllChannels(payload, except) {
    for (const channelName of channels.keys()) {
        broadcastToChannel(channelName, { ...payload, channel: channelName }, except);
    }
}
function broadcastToWebClients(payload, except) {
    for (const [channelName, channelClients] of channels) {
        for (const client of channelClients) {
            if (client === except)
                continue;
            if (socketMeta.get(client)?.isBridge)
                continue;
            if (client.readyState !== client.OPEN)
                continue;
            client.send(JSON.stringify({ ...payload, channel: channelName }));
        }
    }
}
function sendBridgeStatus(ws, channelName) {
    if (ws.readyState !== ws.OPEN)
        return;
    ws.send(JSON.stringify({
        type: "bridge_status",
        available: isBridgeAvailable(),
        channel: channelName,
        bridges: bridgeSummaries(),
    }));
}
function broadcastBridgeStatus(except) {
    for (const channelName of channels.keys()) {
        const payload = {
            type: "bridge_status",
            available: isBridgeAvailable(),
            channel: channelName,
            bridges: bridgeSummaries(),
        };
        const channelClients = channels.get(channelName);
        if (!channelClients)
            continue;
        const raw = JSON.stringify(payload);
        for (const client of channelClients) {
            if (client !== except && client.readyState === client.OPEN) {
                client.send(raw);
            }
        }
    }
}
function sendBridgesSnapshot(ws, channelName) {
    if (ws.readyState !== ws.OPEN)
        return;
    ws.send(JSON.stringify({
        type: "bridges_snapshot",
        channel: channelName,
        bridges: bridgeSnapshotPayload(),
    }));
}
function broadcastBridgesSnapshot(except) {
    broadcastToAllChannels({
        type: "bridges_snapshot",
        bridges: bridgeSnapshotPayload(),
    }, except);
}
function getBridgeEntry(bridgeId) {
    if (!bridgeId)
        return undefined;
    const entry = bridges.get(bridgeId);
    if (!entry || entry.ws.readyState !== entry.ws.OPEN)
        return undefined;
    return entry;
}
function findBridgeByKind(bridgeKind) {
    for (const entry of bridges.values()) {
        if (entry.bridgeKind === bridgeKind && entry.ws.readyState === entry.ws.OPEN) {
            return entry;
        }
    }
    return undefined;
}
function sendToBridge(bridgeId, payload) {
    const entry = getBridgeEntry(bridgeId);
    if (!entry)
        return false;
    entry.ws.send(JSON.stringify(payload));
    return true;
}
function removeBridge(ws) {
    const meta = socketMeta.get(ws);
    const bridgeId = meta?.bridgeId;
    if (!bridgeId)
        return;
    bridges.delete(bridgeId);
    socketMeta.set(ws, { isBridge: true });
}
function evictBridgesByKind(bridgeKind, exceptWs) {
    for (const [bridgeId, entry] of bridges) {
        if (entry.bridgeKind !== bridgeKind)
            continue;
        if (entry.ws === exceptWs)
            continue;
        bridges.delete(bridgeId);
        if (entry.ws.readyState === entry.ws.OPEN) {
            logger.info(`Evicting bridge ${bridgeId} (${entry.bridgeLabel}) — duplicate ${bridgeKind} bridge detected (tutup terminal bridge-cursor yang lain)`);
            entry.ws.close();
        }
    }
}
function handleConnection(ws) {
    socketMeta.set(ws, { isBridge: false });
    logger.info("Client connected");
    ws.on("message", (raw) => {
        try {
            const data = JSON.parse(String(raw));
            if (data.type === "bridge_register" || data.clientRole === "bridge") {
                const bridgeKind = normalizeBridgeKind(data.bridgeKind);
                const bridgeLabel = data.bridgeLabel?.trim() || BRIDGE_LABELS[bridgeKind];
                const existingMeta = socketMeta.get(ws);
                if (existingMeta?.isBridge && existingMeta.bridgeId) {
                    const existing = bridges.get(existingMeta.bridgeId);
                    if (existing?.ws === ws) {
                        ws.send(JSON.stringify({
                            type: "bridge_registered",
                            bridgeId: existing.bridgeId,
                            bridgeKind: existing.bridgeKind,
                            bridgeLabel: existing.bridgeLabel,
                        }));
                        return;
                    }
                }
                evictBridgesByKind(bridgeKind, ws);
                const bridgeId = createBridgeId(bridgeKind);
                socketMeta.set(ws, { isBridge: true, bridgeId });
                bridges.set(bridgeId, {
                    ws,
                    bridgeId,
                    bridgeKind,
                    bridgeLabel,
                    defaultModel: "",
                    models: [],
                });
                ws.send(JSON.stringify({
                    type: "bridge_registered",
                    bridgeId,
                    bridgeKind,
                    bridgeLabel,
                }));
                logger.info(`Bridge registered: ${bridgeId} (${bridgeLabel})`);
                broadcastBridgeStatus(ws);
                broadcastBridgesSnapshot(ws);
                return;
            }
            if (data.type === "bridge_config") {
                const isBridge = socketMeta.get(ws)?.isBridge ?? false;
                if (!isBridge)
                    return;
                const bridgeId = data.bridgeId ?? socketMeta.get(ws)?.bridgeId;
                if (!bridgeId || !Array.isArray(data.models))
                    return;
                const entry = bridges.get(bridgeId);
                if (!entry || entry.ws !== ws)
                    return;
                const bridgeKind = normalizeBridgeKind(data.bridgeKind ?? entry.bridgeKind);
                if (bridgeKind !== "ollama" && !data.defaultModel)
                    return;
                entry.bridgeKind = bridgeKind;
                entry.bridgeLabel = data.bridgeLabel?.trim() || BRIDGE_LABELS[bridgeKind];
                entry.defaultModel =
                    typeof data.defaultModel === "string" ? data.defaultModel : "";
                entry.models = data.models;
                broadcastBridgesSnapshot(ws);
                for (const channelName of channels.keys()) {
                    broadcastToChannel(channelName, {
                        type: "bridge_config",
                        channel: channelName,
                        bridgeId: entry.bridgeId,
                        bridgeKind: entry.bridgeKind,
                        bridgeLabel: entry.bridgeLabel,
                        defaultModel: entry.defaultModel,
                        models: entry.models,
                    });
                }
                return;
            }
            if (data.type === "bridge_credentials_request") {
                const isBridge = socketMeta.get(ws)?.isBridge ?? false;
                if (!isBridge)
                    return;
                const bridgeId = data.bridgeId ?? socketMeta.get(ws)?.bridgeId;
                const bridgeKind = normalizeBridgeKind(data.bridgeKind);
                if (!bridgeId)
                    return;
                broadcastToWebClients({
                    type: "bridge_credentials_request",
                    bridgeId,
                    bridgeKind,
                }, ws);
                return;
            }
            if (data.type === "bridge_credentials") {
                const isBridge = socketMeta.get(ws)?.isBridge ?? false;
                if (isBridge)
                    return;
                const channelName = data.channel;
                if (!channelName)
                    return;
                const channelClients = channels.get(channelName);
                if (!channelClients?.has(ws))
                    return;
                const bridgeKind = normalizeBridgeKind(data.bridgeKind);
                const target = getBridgeEntry(data.bridgeId) ?? findBridgeByKind(bridgeKind);
                if (!target)
                    return;
                if (bridgeKind === "ollama") {
                    const ollama = parseOllamaCredentials(data.ollama);
                    if (!ollama)
                        return;
                    target.ws.send(JSON.stringify({
                        type: "bridge_credentials",
                        bridgeId: target.bridgeId,
                        bridgeKind: target.bridgeKind,
                        ollama,
                    }));
                    return;
                }
                if (typeof data.apiKey !== "string" || !data.apiKey.trim())
                    return;
                target.ws.send(JSON.stringify({
                    type: "bridge_credentials",
                    bridgeId: target.bridgeId,
                    bridgeKind: target.bridgeKind,
                    apiKey: data.apiKey.trim(),
                }));
                return;
            }
            if (data.type === "bridge_credentials_status") {
                const isBridge = socketMeta.get(ws)?.isBridge ?? false;
                if (!isBridge)
                    return;
                const bridgeId = data.bridgeId ?? socketMeta.get(ws)?.bridgeId;
                const bridgeKind = normalizeBridgeKind(data.bridgeKind);
                if (!bridgeId)
                    return;
                broadcastToWebClients({
                    type: "bridge_credentials_status",
                    bridgeId,
                    bridgeKind,
                    valid: data.valid === true,
                    message: typeof data.message === "string" ? data.message : "",
                }, ws);
                return;
            }
            if (data.type === "user_prompt") {
                if (!data.channel) {
                    ws.send(JSON.stringify({ type: "error", message: "Channel name is required" }));
                    return;
                }
                if (!isBridgeAvailable()) {
                    ws.send(JSON.stringify({
                        type: "agent_job",
                        id: data.id,
                        channel: data.channel,
                        status: "error",
                        message: BRIDGE_OFFLINE_MESSAGE,
                        progress: 100,
                    }));
                    return;
                }
                if (!data.bridgeId) {
                    ws.send(JSON.stringify({
                        type: "agent_job",
                        id: data.id,
                        channel: data.channel,
                        status: "error",
                        message: "bridgeId is required",
                        progress: 100,
                    }));
                    return;
                }
                if (!sendToBridge(data.bridgeId, data)) {
                    ws.send(JSON.stringify({
                        type: "agent_job",
                        id: data.id,
                        channel: data.channel,
                        status: "error",
                        message: BRIDGE_NOT_FOUND_MESSAGE,
                        progress: 100,
                    }));
                }
                return;
            }
            if (data.type === "agent_build") {
                if (!data.channel) {
                    ws.send(JSON.stringify({ type: "error", message: "Channel name is required" }));
                    return;
                }
                if (!isBridgeAvailable()) {
                    ws.send(JSON.stringify({
                        type: "agent_job",
                        id: data.id,
                        channel: data.channel,
                        status: "error",
                        message: BRIDGE_OFFLINE_MESSAGE,
                        progress: 100,
                    }));
                    return;
                }
                if (!data.bridgeId) {
                    ws.send(JSON.stringify({
                        type: "agent_job",
                        id: data.id,
                        channel: data.channel,
                        status: "error",
                        message: "bridgeId is required",
                        progress: 100,
                    }));
                    return;
                }
                if (typeof data.planJobId !== "string" || !data.planJobId) {
                    ws.send(JSON.stringify({
                        type: "agent_job",
                        id: data.id,
                        channel: data.channel,
                        status: "error",
                        message: "planJobId is required",
                        progress: 100,
                    }));
                    return;
                }
                if (!sendToBridge(data.bridgeId, data)) {
                    ws.send(JSON.stringify({
                        type: "agent_job",
                        id: data.id,
                        channel: data.channel,
                        status: "error",
                        message: BRIDGE_NOT_FOUND_MESSAGE,
                        progress: 100,
                    }));
                }
                return;
            }
            if (data.type === "agent_job_cancel") {
                if (!data.channel) {
                    ws.send(JSON.stringify({ type: "error", message: "Channel name is required" }));
                    return;
                }
                if (data.bridgeId) {
                    sendToBridge(data.bridgeId, data);
                }
                return;
            }
            if (data.type === "agent_job") {
                if (!data.channel)
                    return;
                const bridgeId = data.bridgeId ?? socketMeta.get(ws)?.bridgeId;
                const payload = {
                    ...data,
                    bridgeId,
                };
                broadcastToChannel(data.channel, payload, ws);
                void syncJobToRest(payload);
                return;
            }
            if (data.type === "set_channel_target") {
                const channelName = data.channel;
                if (!channelName || !channels.get(channelName)?.has(ws))
                    return;
                const cdpUrl = typeof data.cdpUrl === "string" ? data.cdpUrl.trim() : "";
                const baseUrl = typeof data.baseUrl === "string" ? data.baseUrl.trim() : "";
                if (!cdpUrl && !baseUrl)
                    return;
                setChannelTarget(channelName, {
                    targetId: String(data.targetId ?? "custom"),
                    targetName: String(data.targetName ?? "Target"),
                    cdpUrl: cdpUrl || baseUrl,
                    baseUrl: baseUrl || undefined,
                    recordVideo: data.recordVideo === true,
                    videoDir: typeof data.videoDir === "string" ? data.videoDir : defaultVideoDir(channelName),
                    windowTitle: typeof data.windowTitle === "string" && data.windowTitle.trim()
                        ? data.windowTitle.trim()
                        : getChannelTarget(channelName)?.windowTitle,
                });
                ws.send(JSON.stringify({
                    type: "channel_target_set",
                    channel: channelName,
                    target: getChannelTarget(channelName),
                }));
                return;
            }
            if (data.type === "join") {
                const channelName = data.channel;
                if (!channelName) {
                    ws.send(JSON.stringify({ type: "error", message: "Channel name is required" }));
                    return;
                }
                if (!channels.has(channelName))
                    channels.set(channelName, new Set());
                channels.get(channelName).add(ws);
                ws.send(JSON.stringify({
                    type: "system",
                    message: `Joined channel: ${channelName}`,
                    channel: channelName,
                }));
                ws.send(JSON.stringify({
                    type: "system",
                    message: {
                        id: data.id,
                        result: `Connected to channel: ${channelName}`,
                    },
                    channel: channelName,
                }));
                sendBridgeStatus(ws, channelName);
                sendBridgesSnapshot(ws, channelName);
                return;
            }
            if (data.type === "refresh_status") {
                const channelName = data.channel;
                if (!channelName || !channels.get(channelName)?.has(ws))
                    return;
                sendBridgeStatus(ws, channelName);
                sendBridgesSnapshot(ws, channelName);
                return;
            }
            if (data.type === "message") {
                const channelName = data.channel;
                if (!channelName) {
                    ws.send(JSON.stringify({ type: "error", message: "Channel name is required" }));
                    return;
                }
                const channelClients = channels.get(channelName);
                if (!channelClients?.has(ws)) {
                    ws.send(JSON.stringify({ type: "error", message: "You must join the channel first" }));
                    return;
                }
                for (const client of channelClients) {
                    if (client !== ws && client.readyState === client.OPEN) {
                        client.send(JSON.stringify({
                            type: "broadcast",
                            message: data.message,
                            sender: "peer",
                            channel: channelName,
                        }));
                    }
                }
                return;
            }
            if (data.type === "progress_update") {
                const channelName = data.channel;
                if (!channelName)
                    return;
                const channelClients = channels.get(channelName);
                if (!channelClients?.has(ws))
                    return;
                for (const client of channelClients) {
                    if (client !== ws && client.readyState === client.OPEN) {
                        client.send(JSON.stringify(data));
                    }
                }
            }
        }
        catch (error) {
            logger.error(error instanceof Error ? error.message : String(error));
        }
    });
    ws.on("close", () => {
        const wasBridge = socketMeta.get(ws)?.isBridge ?? false;
        if (wasBridge) {
            removeBridge(ws);
            broadcastBridgeStatus();
            broadcastBridgesSnapshot();
        }
        for (const clients of channels.values())
            clients.delete(ws);
    });
}
const webDist = resolveWebDistPath();
const MIME = {
    ".html": "text/html",
    ".js": "application/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".ico": "image/x-icon",
};
async function readBody(req) {
    const chunks = [];
    for await (const chunk of req)
        chunks.push(Buffer.from(chunk));
    return Buffer.concat(chunks).toString("utf8");
}
async function handleApi(req, res, url) {
    const bridgeSecret = process.env.BRIDGE_INTERNAL_SECRET ?? "dev-bridge-secret";
    const authHeader = req.headers["x-bridge-secret"];
    const authorized = authHeader === bridgeSecret;
    if (url.pathname === "/api/jobs/dispatch" && req.method === "POST") {
        if (!authorized) {
            res.writeHead(401, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: "Unauthorized" }));
            return true;
        }
        try {
            const body = JSON.parse(await readBody(req));
            if (!body.jobId || !body.channel || !body.text?.trim()) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "jobId, channel, text wajib diisi" }));
                return true;
            }
            const result = dispatchToBridge(bridges, body);
            res.writeHead(result.ok ? 200 : 503, { "Content-Type": "application/json" });
            res.end(JSON.stringify(result));
        }
        catch (error) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: error instanceof Error ? error.message : String(error) }));
        }
        return true;
    }
    if (url.pathname === "/api/targets" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
            defaultCdpPort: DEFAULT_CDP_PORT,
            defaultTargetId: DEFAULT_TARGET_ID,
            defaultTargetName: DEFAULT_TARGET_NAME,
        }));
        return true;
    }
    if (url.pathname === "/api/targets/status" && req.method === "GET") {
        const port = Number(url.searchParams.get("port") ?? "9222");
        const ok = await checkCdpAvailable(port);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ port, cdpUrl: `http://127.0.0.1:${port}`, connected: ok }));
        return true;
    }
    if (url.pathname === "/api/targets/launch" && req.method === "POST") {
        try {
            const body = JSON.parse(await readBody(req));
            const channel = body.channel ?? "default";
            const targetId = body.targetId?.trim() || DEFAULT_TARGET_ID;
            const targetName = body.targetName?.trim() || DEFAULT_TARGET_NAME;
            const cdpPort = body.cdpPort ?? DEFAULT_CDP_PORT;
            const exePath = body.exePath ?? "";
            const videoDir = defaultVideoDir(channel);
            const result = await launchElectronApp({
                targetId,
                exePath,
                cdpPort,
                channel,
                videoDir: body.recordVideo ? videoDir : undefined,
            });
            const windowTitle = body.recordVideo
                ? await resolveElectronWindowTitle({
                    pid: result.pid,
                    exePath,
                    fallbackTitle: body.windowTitle?.trim(),
                })
                : undefined;
            setChannelTarget(channel, {
                targetId,
                targetName,
                cdpUrl: result.cdpUrl,
                recordVideo: body.recordVideo === true,
                videoDir,
                windowTitle,
                pid: result.pid,
            });
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, ...result, target: getChannelTarget(channel) }));
        }
        catch (error) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({
                ok: false,
                error: error instanceof Error ? error.message : String(error),
            }));
        }
        return true;
    }
    if (url.pathname === "/api/targets/stop" && req.method === "POST") {
        try {
            const body = JSON.parse(await readBody(req));
            const stopped = stopElectronApp(body.channel ?? "default", body.targetId ?? DEFAULT_TARGET_ID);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, stopped }));
        }
        catch (error) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: String(error) }));
        }
        return true;
    }
    if (url.pathname.startsWith("/api/channel/") && req.method === "GET") {
        const channel = decodeURIComponent(url.pathname.replace("/api/channel/", ""));
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ channel, target: getChannelTarget(channel) ?? null }));
        return true;
    }
    return false;
}
async function serveStatic(req, res, url) {
    const relative = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname.replace(/^\//, ""));
    let filePath = join(webDist, relative);
    if (!existsSync(filePath) && !extname(filePath)) {
        filePath = join(webDist, "index.html");
    }
    if (!existsSync(filePath)) {
        res.writeHead(404);
        res.end("Not found");
        return;
    }
    const ext = extname(filePath);
    if (ext === ".html" || ext === "") {
        const html = await readFile(filePath, "utf8");
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(html);
        return;
    }
    res.writeHead(200, { "Content-Type": MIME[ext] ?? "application/octet-stream" });
    createReadStream(filePath).pipe(res);
}
const server = createServer((req, res) => {
    void (async () => {
        try {
            const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
            if (await handleApi(req, res, url))
                return;
            if (req.method === "GET") {
                await serveStatic(req, res, url);
                return;
            }
            res.writeHead(405);
            res.end("Method not allowed");
        }
        catch (error) {
            res.writeHead(500);
            res.end(error instanceof Error ? error.message : String(error));
        }
    })();
});
const wss = new WebSocketServer({ server });
wss.on("connection", handleConnection);
server.listen(port, host, () => {
    logger.info(`Server on http://${host === "0.0.0.0" ? "localhost" : host}:${port} (WS + Web UI)`);
    logger.info(`Web UI dist: ${webDist}`);
    if (!existsSync(join(webDist, "index.html"))) {
        logger.warn("index.html tidak ditemukan — jalankan: npm run build -w @playwright-automation-mcp/web");
    }
});
