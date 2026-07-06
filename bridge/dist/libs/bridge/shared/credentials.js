const CREDENTIALS_TIMEOUT_MS = 60_000;
export function requestBridgeCredentials(ws, bridgeId, bridgeKind) {
    ws.send(JSON.stringify({
        type: "bridge_credentials_request",
        bridgeId,
        bridgeKind,
    }));
}
export function waitForBridgeCredentials(ws, bridgeId, bridgeKind) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            cleanup();
            reject(new Error(`Timed out after ${CREDENTIALS_TIMEOUT_MS / 1000}s waiting for ${bridgeKind} API key from web UI`));
        }, CREDENTIALS_TIMEOUT_MS);
        const onMessage = (raw) => {
            try {
                const data = JSON.parse(String(raw));
                if (data.type !== "bridge_credentials")
                    return;
                if (data.bridgeId && data.bridgeId !== bridgeId)
                    return;
                if (data.bridgeKind && data.bridgeKind !== bridgeKind)
                    return;
                if (typeof data.apiKey !== "string" || !data.apiKey.trim())
                    return;
                cleanup();
                resolve(data.apiKey.trim());
            }
            catch {
                // ignore malformed messages
            }
        };
        const cleanup = () => {
            clearTimeout(timer);
            ws.off("message", onMessage);
        };
        ws.on("message", onMessage);
        requestBridgeCredentials(ws, bridgeId, bridgeKind);
    });
}
