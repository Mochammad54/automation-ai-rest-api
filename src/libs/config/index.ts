import packageJson from '../../../package.json';

export const APP_NAME = packageJson.name || 'knitto-rest';
export const APP_VERSION = packageJson.version || '0.0.0';

export const NODE_ENV = process.env.NODE_ENV ?? 'development';
export const DEBUG_QUERY = process.env.DEBUG_QUERY ?? 'true';
export const APP_SECRET_KEY = process.env.APP_SECRET_KEY || 'secret';
export const APP_PORT_HTTP = String(process.env.APP_PORT_HTTP) || '8000';

export const postgresConfig = {
	HOST: process.env.DB_HOST_POSTGRES || 'localhost',
	NAME: process.env.DB_NAME_POSTGRES || 'automation_ai',
	USER: process.env.DB_USER_POSTGRES || 'postgres',
	PORT: process.env.DB_PORT_POSTGRES || '5432',
	PASSWORD: process.env.DB_PASS_POSTGRES || 'postgres'
};

export const APP_WS_PORT = String(process.env.APP_WS_PORT || '3060');
export const CURSOR_API_KEY_ENV = process.env.CURSOR_API_KEY || '';
export const BRIDGE_WS_HTTP = process.env.BRIDGE_WS_HTTP || `http://localhost:${APP_WS_PORT}`;
export const BRIDGE_INTERNAL_SECRET = process.env.BRIDGE_INTERNAL_SECRET || 'dev-bridge-secret';

export const mysqlConfig = {
	HOST: process.env.DB_HOST_MYSQL || 'localhost',
	NAME: process.env.DB_NAME_MYSQL || 'db',
	USER: process.env.DB_USER_MYSQL || 'root',
	PORT: process.env.DB_PORT_MYSQL || 3306,
	PASSWORD: process.env.DB_PASS_MYSQL || ''
};

export const rabbitMQConfig = {
	URL: process.env.RABBITMQ_URL || 'amqp://localhost:5672',
	EXCHANGE: process.env.RABBITMQ_EXCHANGE || 'noExchange'
};
