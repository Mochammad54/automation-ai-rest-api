import { ERROR_VALIDATION_MSG } from '@/libs/config/errorMessage';
import {
	boolean,
	InferOutput,
	number,
	object,
	optional,
	picklist,
	string
} from 'valibot';

const createTargetValidation = object({
	name: string(ERROR_VALIDATION_MSG.string('name')),
	target_type: picklist(['web', 'electron']),
	channel_id: optional(string()),
	base_url: optional(string()),
	cdp_url: optional(string()),
	cdp_port: optional(number()),
	exe_path: optional(string()),
	window_title: optional(string()),
	record_video: optional(boolean())
});

export type TCreateTargetValidation = InferOutput<typeof createTargetValidation>;

const updateTargetValidation = object({
	name: optional(string()),
	target_type: optional(picklist(['web', 'electron'])),
	channel_id: optional(string()),
	base_url: optional(string()),
	cdp_url: optional(string()),
	cdp_port: optional(number()),
	exe_path: optional(string()),
	window_title: optional(string()),
	record_video: optional(boolean()),
	is_active: optional(boolean())
});

export type TUpdateTargetValidation = InferOutput<typeof updateTargetValidation>;

export default {
	createTargetValidation,
	updateTargetValidation
};
