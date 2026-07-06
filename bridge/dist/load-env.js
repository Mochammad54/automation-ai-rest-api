import dotenv from 'dotenv';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const bridgeSrcDir = dirname(fileURLToPath(import.meta.url));
const bridgeRoot = join(bridgeSrcDir, '..');
const restRoot = join(bridgeRoot, '..');
for (const envPath of [join(restRoot, '.env'), join(bridgeRoot, '.env')]) {
    if (existsSync(envPath)) {
        dotenv.config({ path: envPath });
    }
}
