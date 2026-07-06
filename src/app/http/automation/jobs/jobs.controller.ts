import { TRequestFunction } from '@knittotextile/knitto-http';
import { InvalidParameterException } from '@knittotextile/knitto-core-backend/dist/CoreException';
import JobsRepository from './jobs.repository';
import PromptsRepository from '../prompts/prompts.repository';
import TargetsRepository from '../targets/targets.repository';
import ChannelsRepository from '../channels/channels.repository';
import { TCreateJobValidation, TUpdateJobStatusValidation } from './jobs.request';
import {
	DEFAULT_AUTOMATION_CHANNEL,
	dispatchJobToBridge,
	type BridgeDispatchTarget
} from '@/services/bridge-dispatch.service';

function mapTargetForBridge(target: AutomationEntity.ITarget): BridgeDispatchTarget {
	return {
		targetId: target.id,
		targetName: target.name,
		baseUrl: target.base_url ?? undefined,
		cdpUrl:
			target.cdp_url ??
			(target.target_type === 'electron' ? `http://127.0.0.1:${target.cdp_port}` : undefined),
		recordVideo: target.record_video,
		windowTitle: target.window_title ?? undefined
	};
}

async function dispatchCreatedJob(
	job: AutomationEntity.IJob,
	target?: AutomationEntity.ITarget | null,
	channelName = DEFAULT_AUTOMATION_CHANNEL
): Promise<void> {
	await dispatchJobToBridge({
		jobId: job.id,
		channel: channelName,
		text: job.prompt_text,
		mode: job.mode,
		model: job.model ?? undefined,
		target: target ? mapTargetForBridge(target) : undefined
	});
}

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
	const channelsRepository = new ChannelsRepository();
	const targetsRepository = new TargetsRepository();

	if (body.prompt_id) {
		const promptsRepository = new PromptsRepository();
		await promptsRepository.incrementUseCount(body.prompt_id);
	}

	const channel = await channelsRepository.upsert(DEFAULT_AUTOMATION_CHANNEL, req.userId);

	let targetId = body.target_id;
	if (!targetId) {
		const active = await targetsRepository.findActiveByChannel(channel.id);
		targetId = active?.id ?? (await targetsRepository.findAnyActive())?.id;
	}

	const target = targetId ? await targetsRepository.findById(targetId) : null;

	const result = await jobsRepository.create({
		...body,
		channel_id: channel.id,
		target_id: targetId,
		created_by: req.userId
	});

	void dispatchCreatedJob(result, target, DEFAULT_AUTOMATION_CHANNEL);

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
