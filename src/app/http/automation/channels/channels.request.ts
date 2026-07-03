import { ERROR_VALIDATION_MSG } from '@/libs/config/errorMessage';
import { InferOutput, object, string } from 'valibot';

const createChannelValidation = object({
	name: string(ERROR_VALIDATION_MSG.string('name'))
});

export type TCreateChannelValidation = InferOutput<typeof createChannelValidation>;

export default {
	createChannelValidation
};
