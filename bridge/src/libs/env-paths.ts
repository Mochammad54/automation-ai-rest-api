import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const libsDir = dirname(fileURLToPath(import.meta.url));

export const bridgeRoot = join(libsDir, '..');
export const restRoot = join(bridgeRoot, '..');
export const monorepoRoot = join(restRoot, '..');
