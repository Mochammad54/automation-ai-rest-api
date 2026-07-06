import { BRIDGE_INTERNAL_SECRET, BRIDGE_WS_HTTP } from '@/libs/config';
import { logger } from '@knittotextile/knitto-core-backend';

export const DEFAULT_AUTOMATION_CHANNEL = 'default';

export interface BridgeDispatchTarget {
	targetId: string;
	targetName: string;
	baseUrl?: string;
	cdpUrl?: string;
	recordVideo?: boolean;
	windowTitle?: string;
}

export interface BridgeDispatchPayload {
	jobId: string;
	channel: string;
	text: string;
	mode?: string;
	model?: string;
	target?: BridgeDispatchTarget;
}

export async function dispatchJobToBridge(payload: BridgeDispatchPayload): Promise<void> {
	try {
		const res = await fetch(`${BRIDGE_WS_HTTP}/api/jobs/dispatch`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'X-Bridge-Secret': BRIDGE_INTERNAL_SECRET
			},
			body: JSON.stringify(payload)
		});

		const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };

		if (!res.ok || body.ok === false) {
			logger.warn(
				`Bridge dispatch gagal untuk job ${payload.jobId}: ${body.error ?? res.statusText}`
			);
		}
	} catch (error) {
		logger.warn(
			`Bridge dispatch error untuk job ${payload.jobId}: ${error instanceof Error ? error.message : String(error)}`
		);
	}
}
