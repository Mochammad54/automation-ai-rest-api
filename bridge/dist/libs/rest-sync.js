import { createLogger } from './logger.js';
const log = createLogger('rest-sync');
const REST_API_URL = process.env.REST_API_URL ?? 'http://localhost:8000';
const BRIDGE_INTERNAL_SECRET = process.env.BRIDGE_INTERNAL_SECRET ?? 'dev-bridge-secret';
const SYNC_STATUSES = new Set(['running', 'completed', 'error', 'cancelled']);
export async function syncJobToRest(msg) {
    if (!SYNC_STATUSES.has(msg.status))
        return;
    try {
        const res = await fetch(`${REST_API_URL}/internal/automation/jobs/${msg.id}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'X-Bridge-Secret': BRIDGE_INTERNAL_SECRET,
            },
            body: JSON.stringify({
                status: msg.status,
                result_text: msg.result ?? (msg.status === 'completed' ? msg.message : undefined),
                error_message: msg.status === 'error' ? msg.message : undefined,
            }),
        });
        if (!res.ok) {
            const text = await res.text().catch(() => '');
            log.warn(`REST sync failed ${msg.id} (${res.status}): ${text}`);
        }
    }
    catch (error) {
        log.warn(`REST sync error ${msg.id}: ${error instanceof Error ? error.message : String(error)}`);
    }
}
