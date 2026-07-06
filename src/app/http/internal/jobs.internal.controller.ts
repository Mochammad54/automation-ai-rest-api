import { TRequestFunction } from '@knittotextile/knitto-http';
import { InvalidParameterException } from '@knittotextile/knitto-core-backend/dist/CoreException';
import { BRIDGE_INTERNAL_SECRET } from '@/libs/config';
import JobsRepository from '../automation/jobs/jobs.repository';
import { TUpdateJobStatusValidation } from '../automation/jobs/jobs.request';

const updateStatusInternal: TRequestFunction = async (req) => {
	const secret = req.headers['x-bridge-secret'];
	if (secret !== BRIDGE_INTERNAL_SECRET) {
		throw new InvalidParameterException('Bridge secret tidak valid');
	}

	const body = req.body as TUpdateJobStatusValidation;
	const repository = new JobsRepository();
	const result = await repository.updateStatus(String(req.params.id), body);

	if (!result) {
		throw new InvalidParameterException('Job tidak ditemukan', { id: req.params.id });
	}

	return {
		message: 'Status job berhasil diperbarui',
		result
	};
};

export default {
	updateStatusInternal
};
