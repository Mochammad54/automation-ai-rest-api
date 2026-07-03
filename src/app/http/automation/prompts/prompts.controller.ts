import { TRequestFunction } from '@knittotextile/knitto-http';
import { InvalidParameterException } from '@knittotextile/knitto-core-backend/dist/CoreException';
import PromptsRepository from './prompts.repository';
import { TCreatePromptValidation, TUpdatePromptValidation } from './prompts.request';

const list: TRequestFunction = async (req) => {
	const search = typeof req.query.search === 'string' ? req.query.search : undefined;
	const favoriteOnly = req.query.favorite === 'true';
	const repository = new PromptsRepository();
	const result = await repository.get({ search, favoriteOnly });

	return {
		message: 'Success',
		result
	};
};

const getById: TRequestFunction = async (req) => {
	const repository = new PromptsRepository();
	const result = await repository.findById(String(req.params.id));

	if (!result) {
		throw new InvalidParameterException('Prompt tidak ditemukan', { id: req.params.id });
	}

	return {
		message: 'Success',
		result
	};
};

const create: TRequestFunction = async (req) => {
	const body = req.body as TCreatePromptValidation;
	const repository = new PromptsRepository();
	const result = await repository.create({
		...body,
		created_by: req.userId
	});

	return {
		statusCode: 201,
		message: 'Prompt berhasil dibuat',
		result
	};
};

const update: TRequestFunction = async (req) => {
	const id = String(req.params.id);
	const body = req.body as TUpdatePromptValidation;
	const repository = new PromptsRepository();
	const result = await repository.update(id, body);

	if (!result) {
		throw new InvalidParameterException('Prompt tidak ditemukan', { id });
	}

	return {
		message: 'Prompt berhasil diperbarui',
		result
	};
};

const remove: TRequestFunction = async (req) => {
	const repository = new PromptsRepository();
	await repository.delete(String(req.params.id));

	return {
		message: 'Prompt berhasil dihapus',
		result: { deleted: true }
	};
};

const run: TRequestFunction = async (req) => {
	const id = String(req.params.id);
	const repository = new PromptsRepository();
	const prompt = await repository.findById(id);

	if (!prompt) {
		throw new InvalidParameterException('Prompt tidak ditemukan', { id });
	}

	await repository.incrementUseCount(id);

	return {
		message: 'Success',
		result: { prompt, ready: true }
	};
};

export default {
	list,
	getById,
	create,
	update,
	remove,
	run
};
