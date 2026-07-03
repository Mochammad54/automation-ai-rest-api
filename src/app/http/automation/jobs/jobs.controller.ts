import { TRequestFunction } from '@knittotextile/knitto-http';
import { InvalidParameterException } from '@knittotextile/knitto-core-backend/dist/CoreException';
import JobsRepository from './jobs.repository';
import PromptsRepository from '../prompts/prompts.repository';
import { TCreateJobValidation, TUpdateJobStatusValidation } from './jobs.request';

const list: TRequestFunction = async (req) => {
	const limit = Number(req.query.limit ?? 50);
	const repository = new JobsRepository();
	const result = await repository.get(limit);

	return {
		message: 'Success',
		result
	};
};

const getById: TRequestFunction = async (req) => {
	const repository = new JobsRepository();
	const result = await repository.findById(String(req.params.id));

	if (!result) {
		throw new InvalidParameterException('Job tidak ditemukan', { id: req.params.id });
	}

	return {
		message: 'Success',
		result
	};
};

const create: TRequestFunction = async (req) => {
	const body = req.body as TCreateJobValidation;
	const jobsRepository = new JobsRepository();

	if (body.prompt_id) {
		const promptsRepository = new PromptsRepository();
		await promptsRepository.incrementUseCount(body.prompt_id);
	}

	const result = await jobsRepository.create({
		...body,
		created_by: req.userId
	});

	return {
		statusCode: 201,
		message: 'Job berhasil dibuat',
		result
	};
};

const updateStatus: TRequestFunction = async (req) => {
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
	list,
	getById,
	create,
	updateStatus
};
