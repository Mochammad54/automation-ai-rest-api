import WebSocket from "ws";
import { createLogger } from "../../../libs/logger.js";
import config, { setCursorApiKey } from "./config.js";
import { fallbackModelCatalog, fetchModelCatalog, validateCursorApiKey } from "./model-catalog.js";
import { requestBridgeCredentials } from "../shared/credentials.js";
const logger = createLogger("bridge-cursor-ws");
export class BridgeWsClient {
    handlers;
    ws = null;
    reconnectTimer = null;
    bridgeId = null;
    readyPromise = null;
    resolveReady = null;
    constructor(handlers) {
        this.handlers = handlers;
    }
    whenReady() {
        if (!this.readyPromise) {
            this.readyPromise = new Promise((resolve) => {
                this.resolveReady = resolve;
            });
        }
        return this.readyPromise;
    }
    connect() {
        const state = this.ws?.readyState;
        if (state === WebSocket.OPEN || state === WebSocket.CONNECTING)
            return;
        logger.info(`Connecting to ${config.wsUrl}`);
        this.ws = new WebSocket(config.wsUrl);
        this.ws.on("open", () => {
            logger.info("Connected to socket server");
            this.bridgeId = null;
            this.readyPromise = null;
            this.resolveReady = null;
            this.ws?.send(JSON.stringify({
                type: "bridge_register",
                clientRole: "bridge",
                bridgeKind: "cursor",
                bridgeLabel: "Cursor",
            }));
        });
        this.ws.on("message", (raw) => {
            try {
                const data = JSON.parse(String(raw));
                if (data.type === "bridge_registered" && typeof data.bridgeId === "string") {
                    void this.onRegistered(data.bridgeId);
                }
                else if (data.type === "bridge_credentials") {
                    this.onBridgeCredentials(data);
                }
                else if (data.type === "user_prompt") {
                    this.handlers.onUserPrompt(data);
                }
                else if (data.type === "agent_build") {
                    this.handlers.onAgentBuild(data);
                }
                else if (data.type === "agent_job_cancel") {
                    this.handlers.onJobCancel(data);
                }
            }
            catch (error) {
                logger.error(error instanceof Error ? error.message : String(error));
            }
        });
        this.ws.on("close", () => {
            logger.info("Disconnected from socket server; reconnecting in 2s");
            this.scheduleReconnect();
        });
        this.ws.on("error", (err) => {
            logger.error(String(err));
        });
    }
    emitJob(msg) {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
            logger.warn("Cannot emit agent_job: socket not connected");
            return;
        }
        this.ws.send(JSON.stringify({
            ...msg,
            bridgeId: this.bridgeId ?? msg.bridgeId,
        }));
    }
    async onRegistered(bridgeId) {
        this.bridgeId = bridgeId;
        if (config.cursorApiKey) {
            await this.applyCredentials(config.cursorApiKey);
        }
        else if (this.ws) {
            requestBridgeCredentials(this.ws, bridgeId, "cursor");
            this.emitBridgeConfig(fallbackModelCatalog(config.modelId));
        }
        this.resolveReady?.();
        this.resolveReady = null;
    }
    onBridgeCredentials(data) {
        const bridgeId = typeof data.bridgeId === "string" ? data.bridgeId : null;
        if (bridgeId && bridgeId !== this.bridgeId)
            return;
        const apiKey = typeof data.apiKey === "string" ? data.apiKey.trim() : "";
        if (!apiKey)
            return;
        void this.applyCredentials(apiKey);
    }
    async applyCredentials(apiKey) {
        const { valid, message } = await validateCursorApiKey(apiKey);
        if (valid) {
            setCursorApiKey(apiKey);
            logger.info("Cursor API key verified");
            await this.publishBridgeConfig();
        }
        else {
            setCursorApiKey("");
            logger.warn(`Cursor API key rejected: ${message}`);
            this.emitBridgeConfig(fallbackModelCatalog(config.modelId));
        }
        this.emitCredentialsStatus(valid, message);
    }
    emitCredentialsStatus(valid, message) {
        if (!this.bridgeId || !this.ws || this.ws.readyState !== WebSocket.OPEN)
            return;
        this.ws.send(JSON.stringify({
            type: "bridge_credentials_status",
            bridgeId: this.bridgeId,
            bridgeKind: "cursor",
            valid,
            message,
        }));
    }
    async publishBridgeConfig() {
        if (!this.bridgeId)
            return;
        this.emitBridgeConfig(fallbackModelCatalog(config.modelId));
        if (!config.cursorApiKey)
            return;
        try {
            const catalog = await fetchModelCatalog(config.cursorApiKey);
            this.emitBridgeConfig(catalog);
        }
        catch (error) {
            logger.warn(`Cursor model catalog fetch failed; using fallback: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    emitBridgeConfig(catalog) {
        if (!this.bridgeId || !this.ws || this.ws.readyState !== WebSocket.OPEN)
            return;
        this.ws.send(JSON.stringify({
            type: "bridge_config",
            bridgeId: this.bridgeId,
            bridgeKind: "cursor",
            bridgeLabel: "Cursor",
            defaultModel: catalog.defaultModel,
            models: catalog.models,
        }));
        logger.info(`Published bridge_config (${catalog.models.length} models)`);
    }
    scheduleReconnect() {
        if (this.reconnectTimer)
            return;
        this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null;
            if (this.ws) {
                this.ws.removeAllListeners();
                if (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING) {
                    this.ws.close();
                }
                this.ws = null;
            }
            this.connect();
        }, 2000);
    }
}
