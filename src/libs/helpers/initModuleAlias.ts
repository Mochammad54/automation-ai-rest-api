/**
 * File ini berfungsi untuk melakukan inisialisasi module alias pada hasil build
 */

import moduleAlias from 'module-alias';
import { logger } from '@knittotextile/knitto-core-backend';
import path from 'path';

(async () => {
	try {
		if (path.basename(require.main.path) !== 'data:text') {
			moduleAlias.addAliases({
				'@': path.join(process.cwd(), 'dist'),
				'@http': path.join(process.cwd(), 'dist/app/http/'),
				'@httpController': path.join(process.cwd(), 'dist/app/http/controller/'),
				'@httpMiddlewares': path.join(process.cwd(), 'dist/app/http/middleware/'),
				'@shared': path.join(process.cwd(), 'dist/shared/'),
				'@libs': path.join(process.cwd(), 'dist/libs/')
			});

			moduleAlias();
		}
	} catch (error) {
		logger.error(error);
		process.exit(0);
	}
})();
