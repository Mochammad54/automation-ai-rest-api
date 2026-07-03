import { ERROR_VALIDATION_MSG } from '@/libs/config/errorMessage';
import { InferOutput, object, optional, string } from 'valibot';

const createJobValidation = object({
	channel_id: optional(string()),
	target_id: optional(string()),
	prompt_id: optional(string()),
	prompt_text: string(ERROR_VALIDATION_MSG.string('prompt_text')),
	mode: optional(string()),
	model: optional(string())
});

export type TCreateJobValidation = InferOutput<typeof createJobValidation>;

const updateJobStatusValidation = object({
	status: string(ERROR_VALIDATION_MSG.string('status')),
	result_text: optional(string()),
	video_path: optional(string()),
	error_message: optional(string())
});

export type TUpdateJobStatusValidation = InferOutput<typeof updateJobStatusValidation>;

export default {
	createJobValidation,
	updateJobStatusValidation
};
