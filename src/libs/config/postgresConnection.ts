import { Pool, type PoolClient, type QueryResult } from 'pg';
import { postgresConfig, DEBUG_QUERY } from '.';

const pool = new Pool({
	host: postgresConfig.HOST,
	port: Number(postgresConfig.PORT),
	database: postgresConfig.NAME,
	user: postgresConfig.USER,
	password: postgresConfig.PASSWORD,
	max: 20,
});

pool.on('error', (err) => {
	console.error('[postgres] pool error', err);
});

export async function initPostgres(): Promise<void> {
	const client = await pool.connect();
	try {
		await client.query('SELECT 1');
	} finally {
		client.release();
	}
}

export async function pgQuery<T extends object = Record<string, unknown>>(
	sql: string,
	params: unknown[] = []
): Promise<T[]> {
	if (DEBUG_QUERY === 'true') {
		console.debug('[postgres]', sql, params);
	}
	const result: QueryResult<T> = await pool.query(sql, params);
	return result.rows;
}

export async function pgQueryOne<T extends object = Record<string, unknown>>(
	sql: string,
	params: unknown[] = []
): Promise<T | null> {
	const rows = await pgQuery<T>(sql, params);
	return rows[0] ?? null;
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
	const client = await pool.connect();
	try {
		await client.query('BEGIN');
		const result = await fn(client);
		await client.query('COMMIT');
		return result;
	} catch (error) {
		await client.query('ROLLBACK');
		throw error;
	} finally {
		client.release();
	}
}

export default pool;
