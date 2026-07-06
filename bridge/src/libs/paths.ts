import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { monorepoRoot } from './env-paths.js';

export function resolveRecordingsDir(channel: string): string {
	const base =
		process.env.PLAYWRIGHT_VIDEO_DIR ??
		join(monorepoRoot, 'playwright-automation-test', 'recordings', channel);
	mkdirSync(base, { recursive: true });
	return base;
}
