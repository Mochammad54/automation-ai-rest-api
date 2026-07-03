/**
 * File ini berfungsi untuk melakukan inisialisasi module alias pada hasil build
 */

import moduleAlias from 'module-alias';
import { logger } from '@knittotextile/knitto-core-backend';
import path from 'path';

const isRunningFromDist = Boolean(
	require.main?.filename?.includes(`${path.sep}dist${path.sep}`)
);
const baseDir = isRunningFromDist ? 'dist' : 'src';

(async () => {
	try {
		if (path.basename(require.main.path) !== 'data:text') {
			moduleAlias.addAliases({
				'@': path.join(process.cwd(), baseDir),
				'@http': path.join(process.cwd(), `${baseDir}/app/http/`),
				'@httpController': path.join(process.cwd(), `${baseDir}/app/http/controller/`),
				'@httpMiddlewares': path.join(process.cwd(), `${baseDir}/app/http/middleware/`),
				'@shared': path.join(process.cwd(), `${baseDir}/shared/`),
				'@libs': path.join(process.cwd(), `${baseDir}/libs/`)
			});

			moduleAlias();
		}
	} catch (error) {
		logger.error(error);
		process.exit(0);
	}
})();
