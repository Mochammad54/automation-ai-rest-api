import PostgresBaseRepository from '@/libs/helpers/PostgresBaseRepository';

export default class TargetsRepository extends PostgresBaseRepository {
	async get(channelId?: string) {
		if (channelId) {
			return await this.raw<AutomationEntity.ITarget>(
				'SELECT * FROM automation_targets WHERE channel_id = $1 ORDER BY updated_at DESC',
				[channelId]
			);
		}

		return await this.raw<AutomationEntity.ITarget>(
			'SELECT * FROM automation_targets ORDER BY updated_at DESC'
		);
	}

	async findById(id: string) {
		return await this.rawOne<AutomationEntity.ITarget>(
			'SELECT * FROM automation_targets WHERE id = $1',
			[id]
		);
	}

	async findActiveByChannel(channelId: string) {
		return await this.rawOne<AutomationEntity.ITarget>(
			`SELECT * FROM automation_targets
       WHERE channel_id = $1 AND is_active = true
       ORDER BY updated_at DESC LIMIT 1`,
			[channelId]
		);
	}

	async findAnyActive() {
		return await this.rawOne<AutomationEntity.ITarget>(
			`SELECT * FROM automation_targets
       WHERE is_active = true
       ORDER BY updated_at DESC LIMIT 1`
		);
	}

	async create(data: {
		name: string;
		target_type: 'web' | 'electron';
		channel_id?: string;
		base_url?: string;
		cdp_url?: string;
		cdp_port?: number;
		exe_path?: string;
		window_title?: string;
		record_video?: boolean;
		created_by?: number;
	}) {
		const rows = await this.raw<AutomationEntity.ITarget>(
			`INSERT INTO automation_targets
        (name, target_type, channel_id, base_url, cdp_url, cdp_port, exe_path, window_title, record_video, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
			[
				data.name,
				data.target_type,
				data.channel_id ?? null,
				data.base_url ?? null,
				data.cdp_url ?? null,
				data.cdp_port ?? 9222,
				data.exe_path ?? null,
				data.window_title ?? null,
				data.record_video ?? false,
				data.created_by ?? null
			]
		);
		const [row] = rows;
		return row;
	}

	async update(id: string, data: Partial<AutomationEntity.ITarget>) {
		const rows = await this.raw<AutomationEntity.ITarget>(
			`UPDATE automation_targets SET
        name = COALESCE($2, name),
        target_type = COALESCE($3, target_type),
        channel_id = COALESCE($4, channel_id),
        base_url = COALESCE($5, base_url),
        cdp_url = COALESCE($6, cdp_url),
        cdp_port = COALESCE($7, cdp_port),
        exe_path = COALESCE($8, exe_path),
        window_title = COALESCE($9, window_title),
        record_video = COALESCE($10, record_video),
        is_active = COALESCE($11, is_active),
        updated_at = NOW()
       WHERE id = $1 RETURNING *`,
			[
				id,
				data.name ?? null,
				data.target_type ?? null,
				data.channel_id ?? null,
				data.base_url ?? null,
				data.cdp_url ?? null,
				data.cdp_port ?? null,
				data.exe_path ?? null,
				data.window_title ?? null,
				data.record_video ?? null,
				data.is_active ?? null
			]
		);
		return rows[0] ?? null;
	}

	async delete(id: string) {
		await this.raw('DELETE FROM automation_targets WHERE id = $1', [id]);
	}
}
