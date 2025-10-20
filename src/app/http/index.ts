import { logger } from '@knittotextile/knitto-core-backend';
import { ExpressServer } from '@knittotextile/knitto-http';
import { APP_PORT_HTTP } from '@/libs/config';
import path from 'path';
import authorizeMiddleware from '@/libs/middlewares/authorization.middleware';
import gracefulShutdown from '@/libs/config/gracefulShutdown';
import idempotencyRequest from '@/libs/middlewares/idempotency-request';

async function httpServer() {
	try {
		const server = new ExpressServer({
			routerPath: {
				basePath: __dirname,
				exceptDir: [path.join(__dirname, 'middlewares')]
			},
			port: APP_PORT_HTTP
		});

		// semua endpoint secara default perlu login,
		// jika ingin bypass pengecekan token tambahkan path ke file ./libs/config/guestPathHttp.ts
		server.pushGlobalMiddleware(authorizeMiddleware);
		gracefulShutdown.setServer(server.httpServer);
		server.pushGlobalMiddleware(idempotencyRequest);

		await server.start();
	} catch (error) {
		logger.error('HTTP server error');
		throw error;
	}
}

export default httpServer;
