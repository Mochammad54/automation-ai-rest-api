import 'dotenv/config';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const pool = new pg.Pool({
	host: process.env.DB_HOST_POSTGRES || 'localhost',
	port: Number(process.env.DB_PORT_POSTGRES || 5432),
	database: process.env.DB_NAME_POSTGRES || 'automation_ai',
	user: process.env.DB_USER_POSTGRES || 'postgres',
	password: process.env.DB_PASS_POSTGRES || 'postgres'
});

const hash = bcrypt.hashSync('admin123', 10);
await pool.query(
	`INSERT INTO users (username, password_hash, name) VALUES ($1, $2, $3)
   ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
	['admin', hash, 'Administrator']
);
console.log('Seeded admin / admin123');
await pool.end();
