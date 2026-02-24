import { logger, dump } from '@knittotextile/knitto-core-backend';
import { createHttpServer, startHttpServer, pushGlobalHttpMiddleware } from '@knittotextile/knitto-http';
import { APP_PORT_HTTP } from '@/libs/config';
import path from 'path';
import authorizeMiddleware from '@/libs/middlewares/authorization.middleware';
import gracefulShutdown from '@/libs/config/gracefulShutdown';
import idempotencyRequest from '@/libs/middlewares/idempotency-request';

async function httpServer() {
	try {
		const server = createHttpServer({
			routerPath: {
				basePath: __dirname,
				exceptDir: [path.join(__dirname, 'middlewares')]
			},
			port: APP_PORT_HTTP
		});

		// semua endpoint secara default perlu login,
		// jika ingin bypass pengecekan token tambahkan path ke file ./libs/config/guestPathHttp.ts
		pushGlobalHttpMiddleware(server, authorizeMiddleware);
		gracefulShutdown.setServer(server.httpServer);
		pushGlobalHttpMiddleware(server, idempotencyRequest);

		await startHttpServer(server);
	} catch (error) {
		logger.error({ err: error }, 'HTTP server error');
		dump(error);
		throw error;
	}
}

export default httpServer;
