import bcrypt from 'bcryptjs';
import { pgQueryOne } from '@/libs/config/postgresConnection';

export const getUserByUsernameAndPassword = async (username: string, password: string) => {
	const row = await pgQueryOne<AutomationEntity.IUser>(
		'SELECT * FROM users WHERE username = $1 LIMIT 1',
		[username]
	);
	if (!row) {
		return null;
	}
	const ok = await bcrypt.compare(password, row.password_hash);
	if (!ok) {
		return null;
	}
	const user: Entity.IUser = {
		id_user: row.id,
		nama: row.name,
		username: row.username,
		level: 'IMPLEMENTOR',
		password: ''
	};
	return user;
};

export const getUserById = async (userId: number) => {
	const row = await pgQueryOne<AutomationEntity.IUser>(
		'SELECT * FROM users WHERE id = $1 LIMIT 1',
		[userId]
	);
	if (!row) {
		return null;
	}
	const user: Entity.IUser = {
		id_user: row.id,
		nama: row.name,
		username: row.username,
		level: 'IMPLEMENTOR',
		password: ''
	};
	return user;
};
