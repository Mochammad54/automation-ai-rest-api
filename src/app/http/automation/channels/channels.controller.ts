import { TRequestFunction } from '@knittotextile/knitto-http';
import ChannelsRepository from './channels.repository';
import TargetsRepository from '../targets/targets.repository';
import { TCreateChannelValidation } from './channels.request';

const list: TRequestFunction = async () => {
	const repository = new ChannelsRepository();
	const result = await repository.get();

	return {
		message: 'Success',
		result
	};
};

const getByName: TRequestFunction = async (req) => {
	const name = String(req.params.name);
	const channelsRepository = new ChannelsRepository();
	const targetsRepository = new TargetsRepository();
	const channel = await channelsRepository.upsert(name, req.userId);
	const target = channel ? await targetsRepository.findActiveByChannel(channel.id) : null;

	return {
		message: 'Success',
		result: { channel, target }
	};
};

const create: TRequestFunction = async (req) => {
	const { name } = req.body as TCreateChannelValidation;
	const repository = new ChannelsRepository();
	const result = await repository.upsert(name, req.userId);

	return {
		statusCode: 201,
		message: 'Channel berhasil dibuat',
		result
	};
};

export default {
	list,
	getByName,
	create
};
