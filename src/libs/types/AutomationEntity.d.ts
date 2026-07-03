declare namespace AutomationEntity {
	interface IUser {
		id: number;
		username: string;
		password_hash: string;
		name: string;
		created_at: string;
	}

	interface IChannel {
		id: string;
		name: string;
		created_by: number | null;
		created_at: string;
	}

	interface ITarget {
		id: string;
		channel_id: string | null;
		name: string;
		target_type: 'web' | 'electron';
		base_url: string | null;
		cdp_url: string | null;
		cdp_port: number;
		exe_path: string | null;
		window_title: string | null;
		record_video: boolean;
		is_active: boolean;
		created_by: number | null;
		created_at: string;
		updated_at: string;
	}

	interface IPrompt {
		id: string;
		title: string;
		body: string;
		category: string | null;
		target_type: 'web' | 'electron' | 'any' | null;
		is_favorite: boolean;
		use_count: number;
		created_by: number | null;
		created_at: string;
		updated_at: string;
	}

	interface IJob {
		id: string;
		channel_id: string | null;
		target_id: string | null;
		prompt_id: string | null;
		prompt_text: string;
		status: string;
		mode: string;
		model: string | null;
		result_text: string | null;
		video_path: string | null;
		error_message: string | null;
		created_by: number | null;
		started_at: string | null;
		finished_at: string | null;
		created_at: string;
	}
}
