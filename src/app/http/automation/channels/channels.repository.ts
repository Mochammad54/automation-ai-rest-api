import PostgresBaseRepository from '@/libs/helpers/PostgresBaseRepository';

export default class ChannelsRepository extends PostgresBaseRepository {
	async get() {
		return await this.raw<AutomationEntity.IChannel>(
			'SELECT * FROM automation_channels ORDER BY created_at DESC'
		);
	}

	async findByName(name: string) {
		return await this.rawOne<AutomationEntity.IChannel>(
			'SELECT * FROM automation_channels WHERE name = $1',
			[name]
		);
	}

	async findById(id: string) {
		return await this.rawOne<AutomationEntity.IChannel>(
			'SELECT * FROM automation_channels WHERE id = $1',
			[id]
		);
	}

	async upsert(name: string, createdBy?: number) {
		const existing = await this.findByName(name);
		if (existing) {
			return existing;
		}

		const rows = await this.raw<AutomationEntity.IChannel>(
			'INSERT INTO automation_channels (name, created_by) VALUES ($1, $2) RETURNING *',
			[name, createdBy ?? null]
		);
		const [row] = rows;
		return row;
	}
}
