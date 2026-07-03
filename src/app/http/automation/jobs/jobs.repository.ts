import PostgresBaseRepository from '@/libs/helpers/PostgresBaseRepository';

export default class JobsRepository extends PostgresBaseRepository {
	async get(limit = 50) {
		return await this.raw<AutomationEntity.IJob>(
			'SELECT * FROM automation_jobs ORDER BY created_at DESC LIMIT $1',
			[limit]
		);
	}

	async findById(id: string) {
		return await this.rawOne<AutomationEntity.IJob>(
			'SELECT * FROM automation_jobs WHERE id = $1',
			[id]
		);
	}

	async create(data: {
		channel_id?: string;
		target_id?: string;
		prompt_id?: string;
		prompt_text: string;
		mode?: string;
		model?: string;
		created_by?: number;
	}) {
		const rows = await this.raw<AutomationEntity.IJob>(
			`INSERT INTO automation_jobs
        (channel_id, target_id, prompt_id, prompt_text, mode, model, created_by, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'queued')
       RETURNING *`,
			[
				data.channel_id ?? null,
				data.target_id ?? null,
				data.prompt_id ?? null,
				data.prompt_text,
				data.mode ?? 'agent',
				data.model ?? 'auto',
				data.created_by ?? null
			]
		);
		const [row] = rows;
		return row;
	}

	async updateStatus(
		id: string,
		data: {
			status: string;
			result_text?: string;
			video_path?: string;
			error_message?: string;
		}
	) {
		const rows = await this.raw<AutomationEntity.IJob>(
			`UPDATE automation_jobs SET
        status = $2,
        result_text = COALESCE($3, result_text),
        video_path = COALESCE($4, video_path),
        error_message = COALESCE($5, error_message),
        started_at = CASE WHEN $2 = 'running' AND started_at IS NULL THEN NOW() ELSE started_at END,
        finished_at = CASE WHEN $2 IN ('completed','error','cancelled') THEN NOW() ELSE finished_at END
       WHERE id = $1 RETURNING *`,
			[
				id,
				data.status,
				data.result_text ?? null,
				data.video_path ?? null,
				data.error_message ?? null
			]
		);
		return rows[0] ?? null;
	}
}
