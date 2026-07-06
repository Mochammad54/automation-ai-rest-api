function normalizeMode(mode) {
    return mode === "plan" || mode === "ask" ? mode : "agent";
}
export class JobQueue {
    emit;
    maxConcurrent;
    startJob;
    pending = new Map();
    runningCount = new Map();
    activeCancels = new Map();
    constructor(emit, maxConcurrent, startJob) {
        this.emit = emit;
        this.maxConcurrent = maxConcurrent;
        this.startJob = startJob;
    }
    enqueueFromMessage(msg) {
        this.enqueue({
            id: msg.id,
            channel: msg.channel,
            text: msg.text,
            strategy: msg.strategy,
            model: msg.model,
            mode: normalizeMode(msg.mode),
            images: msg.images,
            action: "prompt",
        });
    }
    enqueueFromBuild(msg) {
        this.enqueue({
            id: msg.id,
            channel: msg.channel,
            text: "",
            model: msg.model,
            mode: "agent",
            action: "build",
            planJobId: msg.planJobId,
            planText: msg.planText,
        });
    }
    enqueue(job) {
        this.emit({
            type: "agent_job",
            id: job.id,
            channel: job.channel,
            status: "queued",
            message: "Waiting in queue…",
            progress: 0,
            mode: job.mode,
            planJobId: job.planJobId,
        });
        const list = this.pending.get(job.channel) ?? [];
        list.push(job);
        this.pending.set(job.channel, list);
        void this.pump(job.channel);
    }
    async cancel(jobId, channel) {
        const list = this.pending.get(channel);
        if (list) {
            const idx = list.findIndex((j) => j.id === jobId);
            if (idx >= 0) {
                list.splice(idx, 1);
                this.emit({
                    type: "agent_job",
                    id: jobId,
                    channel,
                    status: "cancelled",
                    message: "Cancelled while queued",
                });
                return true;
            }
        }
        const cancelFn = this.activeCancels.get(jobId);
        if (cancelFn) {
            await cancelFn();
            this.activeCancels.delete(jobId);
            return true;
        }
        return false;
    }
    getRunning(channel) {
        return this.runningCount.get(channel) ?? 0;
    }
    async pump(channel) {
        while (this.getRunning(channel) < this.maxConcurrent) {
            const list = this.pending.get(channel);
            if (!list?.length)
                return;
            const job = list.shift();
            if (!list.length)
                this.pending.delete(channel);
            this.runningCount.set(channel, this.getRunning(channel) + 1);
            const handle = this.startJob(job, this.emit);
            this.activeCancels.set(job.id, handle.cancel);
            try {
                await handle.promise;
            }
            finally {
                this.activeCancels.delete(job.id);
                this.runningCount.set(channel, Math.max(0, this.getRunning(channel) - 1));
                void this.pump(channel);
            }
        }
    }
}
