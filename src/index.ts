import './libs/config/init-env';
import './libs/config/init-logger';
import './libs/helpers/initModuleAlias';
import { dump } from '@knittotextile/knitto-core-backend';
import httpServer from '@http/index';
import { initPostgres } from './libs/config/postgresConnection';

(
	async () => {
		try {
			await initPostgres();
			await httpServer();
		} catch (error) {
			dump(error);
			process.exit(1);
		}
	}
)();
