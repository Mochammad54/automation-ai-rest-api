import { ExpressType } from '@knittotextile/knitto-http';

export const logoutUseCase = async (_ctx: {
	req: ExpressType.Request;
	userId: number;
}) => ({});
