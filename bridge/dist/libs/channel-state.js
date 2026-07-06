import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
function storePath() {
    const dir = process.env.PA_CHANNEL_STORE ?? join(tmpdir(), "playwright-automation-mcp");
    return join(dir, "channels.json");
}
function loadAll() {
    const path = storePath();
    if (!existsSync(path))
        return {};
    try {
        return JSON.parse(readFileSync(path, "utf8"));
    }
    catch {
        return {};
    }
}
function saveAll(data) {
    const path = storePath();
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify(data, null, 2), "utf8");
}
export function setChannelTarget(channel, target) {
    const all = loadAll();
    all[channel] = { ...target, updatedAt: Date.now() };
    saveAll(all);
}
export function getChannelTarget(channel) {
    return loadAll()[channel];
}
export function clearChannelTarget(channel) {
    const all = loadAll();
    delete all[channel];
    saveAll(all);
}
