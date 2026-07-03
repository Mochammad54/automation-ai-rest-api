import { ERROR_VALIDATION_MSG } from '@/libs/config/errorMessage';
import { boolean, InferOutput, object, optional, picklist, string } from 'valibot';

const createPromptValidation = object({
	title: string(ERROR_VALIDATION_MSG.string('title')),
	body: string(ERROR_VALIDATION_MSG.string('body')),
	category: optional(string()),
	target_type: optional(picklist(['web', 'electron', 'any'])),
	is_favorite: optional(boolean())
});

export type TCreatePromptValidation = InferOutput<typeof createPromptValidation>;

const updatePromptValidation = object({
	title: optional(string()),
	body: optional(string()),
	category: optional(string()),
	target_type: optional(picklist(['web', 'electron', 'any'])),
	is_favorite: optional(boolean())
});

export type TUpdatePromptValidation = InferOutput<typeof updatePromptValidation>;

export default {
	createPromptValidation,
	updatePromptValidation
};
