import PostgresBaseRepository from '@/libs/helpers/PostgresBaseRepository';

export default class PromptsRepository extends PostgresBaseRepository {
	async get(opts?: { search?: string; favoriteOnly?: boolean }) {
		const params: unknown[] = [];
		let where = 'WHERE 1=1';

		if (opts?.favoriteOnly) {
			where += ' AND is_favorite = true';
		}

		if (opts?.search?.trim()) {
			params.push(`%${opts.search.trim()}%`);
			where += ` AND (title ILIKE $${params.length} OR body ILIKE $${params.length})`;
		}

		return await this.raw<AutomationEntity.IPrompt>(
			`SELECT * FROM automation_prompts ${where} ORDER BY is_favorite DESC, use_count DESC, updated_at DESC`,
			params
		);
	}

	async findById(id: string) {
		return await this.rawOne<AutomationEntity.IPrompt>(
			'SELECT * FROM automation_prompts WHERE id = $1',
			[id]
		);
	}

	async create(data: {
		title: string;
		body: string;
		category?: string;
		target_type?: string;
		is_favorite?: boolean;
		created_by?: number;
	}) {
		const rows = await this.raw<AutomationEntity.IPrompt>(
			`INSERT INTO automation_prompts (title, body, category, target_type, is_favorite, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
			[
				data.title,
				data.body,
				data.category ?? null,
				data.target_type ?? 'any',
				data.is_favorite ?? false,
				data.created_by ?? null
			]
		);
		const [row] = rows;
		return row;
	}

	async update(
		id: string,
		data: Partial<{
			title: string;
			body: string;
			category: string;
			target_type: string;
			is_favorite: boolean;
		}>
	) {
		const rows = await this.raw<AutomationEntity.IPrompt>(
			`UPDATE automation_prompts SET
        title = COALESCE($2, title),
        body = COALESCE($3, body),
        category = COALESCE($4, category),
        target_type = COALESCE($5, target_type),
        is_favorite = COALESCE($6, is_favorite),
        updated_at = NOW()
       WHERE id = $1 RETURNING *`,
			[
				id,
				data.title ?? null,
				data.body ?? null,
				data.category ?? null,
				data.target_type ?? null,
				data.is_favorite ?? null
			]
		);
		return rows[0] ?? null;
	}

	async delete(id: string) {
		await this.raw('DELETE FROM automation_prompts WHERE id = $1', [id]);
	}

	async incrementUseCount(id: string) {
		await this.raw(
			'UPDATE automation_prompts SET use_count = use_count + 1, updated_at = NOW() WHERE id = $1',
			[id]
		);
	}
}
