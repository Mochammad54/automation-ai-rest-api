import { join } from 'node:path';
import { monorepoRoot } from '../../env-paths.js';

export function resolvePlaywrightMcpPath(): string {
	if (process.env.PA_MCP_PATH) return process.env.PA_MCP_PATH;
	return join(monorepoRoot, 'playwright-automation-test', 'dist', 'index.js');
}

/** Web UI statis tidak dipakai — React app terpisah */
export function resolveWebDistPath(): string {
	return join(monorepoRoot, '__no_web_dist__');
}
