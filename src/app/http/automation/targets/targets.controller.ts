import { TRequestFunction } from '@knittotextile/knitto-http';
import { InvalidParameterException } from '@knittotextile/knitto-core-backend/dist/CoreException';
import TargetsRepository from './targets.repository';
import { TCreateTargetValidation, TUpdateTargetValidation } from './targets.request';

const list: TRequestFunction = async (req) => {
	const channelId = typeof req.query.channel_id === 'string' ? req.query.channel_id : undefined;
	const repository = new TargetsRepository();
	const result = await repository.get(channelId);

	return {
		message: 'Success',
		result
	};
};

const getById: TRequestFunction = async (req) => {
	const repository = new TargetsRepository();
	const result = await repository.findById(String(req.params.id));

	if (!result) {
		throw new InvalidParameterException('Target tidak ditemukan', { id: req.params.id });
	}

	return {
		message: 'Success',
		result
	};
};

const create: TRequestFunction = async (req) => {
	const body = req.body as TCreateTargetValidation;
	const repository = new TargetsRepository();
	const result = await repository.create({
		...body,
		created_by: req.userId
	});

	return {
		statusCode: 201,
		message: 'Target berhasil dibuat',
		result
	};
};

const update: TRequestFunction = async (req) => {
	const id = String(req.params.id);
	const body = req.body as TUpdateTargetValidation;
	const repository = new TargetsRepository();
	const result = await repository.update(id, body);

	if (!result) {
		throw new InvalidParameterException('Target tidak ditemukan', { id });
	}

	return {
		message: 'Target berhasil diperbarui',
		result
	};
};

const remove: TRequestFunction = async (req) => {
	const repository = new TargetsRepository();
	await repository.delete(String(req.params.id));

	return {
		message: 'Target berhasil dihapus',
		result: { deleted: true }
	};
};

export default {
	list,
	getById,
	create,
	update,
	remove
};
