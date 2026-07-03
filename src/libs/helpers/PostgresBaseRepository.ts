import { pgQuery, pgQueryOne } from '@/libs/config/postgresConnection';

export default class PostgresBaseRepository {
	async raw<T extends object = Record<string, unknown>>(
		sql: string,
		params: unknown[] = []
	): Promise<T[]> {
		return await pgQuery<T>(sql, params);
	}

	async rawOne<T extends object = Record<string, unknown>>(
		sql: string,
		params: unknown[] = []
	): Promise<T | null> {
		return await pgQueryOne<T>(sql, params);
	}
}
