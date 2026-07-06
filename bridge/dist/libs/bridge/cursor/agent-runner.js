import { createLogger } from "../../../libs/logger.js";
import { Agent, CursorAgentError } from "@cursor/sdk";
import config from "./config.js";
import { buildCursorMcpServers } from "../shared/playwright-mcp-config.js";
import { deletePlanSession, getPlanSession, patchPlanSession, setPlanSession, } from "../shared/plan-sessions.js";
import { buildAgentPrompt, buildCursorSdkMessage, buildPlanBuildMessage, buildRevisedPlanBuildMessage, } from "../shared/prompt-builder.js";
import { formatJobResult } from "../shared/result-format.js";
import { createPlanStreamState, handleInteractionUpdate, handleSdkStreamEvent, toPlanPayload, } from "./sdk-stream.js";
const logger = createLogger("bridge-cursor");
function truncate(text, max = 200) {
    return text.length <= max ? text : `${text.slice(0, max)}…`;
}
function resolveCursorSdkMode(mode) {
    return mode === "plan" ? "plan" : "agent";
}
function mcpServers(channelId) {
    return buildCursorMcpServers({
        command: config.playwrightMcpCommand,
        args: [config.playwrightMcpPath],
        wsHost: config.wsHost,
        wsPort: config.wsPort,
        channelId,
    });
}
function agentOptions(modelId, sdkMode, channelId) {
    return {
        apiKey: config.cursorApiKey,
        model: { id: modelId },
        mode: sdkMode,
        local: {
            cwd: config.bridgeCwd,
            settingSources: [],
        },
        mcpServers: mcpServers(channelId),
    };
}
function sendOptions(modelId, sdkMode, channelId) {
    return {
        model: { id: modelId },
        mode: sdkMode,
        mcpServers: mcpServers(channelId),
    };
}
async function disposeAgent(agent) {
    const dispose = agent[Symbol.asyncDispose];
    if (typeof dispose === "function")
        await dispose.call(agent);
}
export function startBridgeJob(job, emit) {
    let runCancel = null;
    let cancelled = false;
    const cancel = async () => {
        cancelled = true;
        if (runCancel)
            await runCancel();
    };
    const emitCancelled = () => {
        emit({
            type: "agent_job",
            id: job.id,
            channel: job.channel,
            status: "cancelled",
            message: "Cancelled",
            mode: job.mode,
            planJobId: job.planJobId,
        });
    };
    const promise = (async () => {
        if (!config.cursorApiKey) {
            throw new Error("Cursor API key belum tersedia — simpan di tab Agent web UI");
        }
        if (job.action === "build") {
            await runBuildJob(job, emit, () => cancelled, (fn) => {
                runCancel = fn;
            }, emitCancelled);
            return;
        }
        await runPromptJob(job, emit, () => cancelled, (fn) => {
            runCancel = fn;
        }, emitCancelled);
    })().catch((error) => {
        if (cancelled)
            return;
        emit({
            type: "agent_job",
            id: job.id,
            channel: job.channel,
            status: "error",
            message: error instanceof Error ? error.message : String(error),
            progress: 100,
            mode: job.mode,
        });
    });
    return { promise, cancel };
}
async function runBuildJob(job, emit, isCancelled, setRunCancel, emitCancelled) {
    const planJobId = job.planJobId;
    if (!planJobId) {
        throw new Error("planJobId is required for build jobs");
    }
    const session = getPlanSession(planJobId);
    if (!session) {
        throw new Error("Plan session expired or not found — re-run Plan mode before building");
    }
    if (job.planText?.trim()) {
        patchPlanSession(planJobId, {
            planText: job.planText.trim(),
            planMarkdown: job.planText.trim(),
        });
    }
    const activeSession = getPlanSession(planJobId) ?? session;
    const modelId = job.model ?? activeSession.model ?? config.modelId;
    emit({
        type: "agent_job",
        id: job.id,
        channel: job.channel,
        status: "running",
        message: "Building from plan…",
        progress: 5,
        mode: "agent",
        planJobId,
    });
    const editMcp = mcpServers(job.channel);
    const revisedPlan = job.planText?.trim();
    const buildMessage = revisedPlan
        ? buildRevisedPlanBuildMessage(revisedPlan)
        : buildPlanBuildMessage();
    if (activeSession.cursorAgentId) {
        const agent = await Agent.resume(activeSession.cursorAgentId, {
            apiKey: config.cursorApiKey,
            model: { id: modelId },
            local: {
                cwd: config.bridgeCwd,
                settingSources: [],
            },
            mcpServers: editMcp,
        });
        if (isCancelled()) {
            emitCancelled();
            await disposeAgent(agent);
            return;
        }
        const run = await agent.send(buildMessage, sendOptions(modelId, "agent", job.channel));
        setRunCancel(async () => {
            await run.cancel();
        });
        const planState = createPlanStreamState({
            markdown: activeSession.planMarkdown ?? "",
            todos: activeSession.planTodos ?? [],
        });
        await streamRun(job, run, emit, isCancelled, emitCancelled, "agent", undefined, planState);
        deletePlanSession(planJobId);
        await disposeAgent(agent);
        return;
    }
    const promptInput = buildAgentPrompt({
        channel: job.channel,
        text: "",
        strategy: activeSession.strategy,
        mode: "agent",
        planText: activeSession.planText,
    });
    const agent = await Agent.create(agentOptions(modelId, "agent", job.channel));
    if (isCancelled()) {
        emitCancelled();
        await disposeAgent(agent);
        return;
    }
    const run = await agent.send(buildCursorSdkMessage(promptInput), sendOptions(modelId, "agent", job.channel));
    setRunCancel(async () => {
        await run.cancel();
    });
    const planState = createPlanStreamState({
        markdown: activeSession.planMarkdown ?? "",
        todos: activeSession.planTodos ?? [],
    });
    await streamRun(job, run, emit, isCancelled, emitCancelled, "agent", undefined, planState);
    deletePlanSession(planJobId);
    await disposeAgent(agent);
}
function emitPlanProgress(job, emit, mode, planState, message) {
    if (!planState.markdown && !planState.todos.length)
        return;
    emit({
        type: "agent_job",
        id: job.id,
        channel: job.channel,
        status: "running",
        message,
        progress: mode === "plan" ? 50 : 30,
        mode,
        plan: toPlanPayload(planState),
        planTodos: [...planState.todos],
        planJobId: job.planJobId,
    });
}
async function runPromptJob(job, emit, isCancelled, setRunCancel, emitCancelled) {
    const mode = job.mode ?? "agent";
    const allowEdit = mode === "agent";
    const sdkMode = resolveCursorSdkMode(mode);
    const promptInput = buildAgentPrompt({
        channel: job.channel,
        text: job.text,
        strategy: job.strategy,
        images: job.images,
        mode,
    });
    const modelId = job.model ?? config.modelId;
    const sendMessage = buildCursorSdkMessage(promptInput);
    emit({
        type: "agent_job",
        id: job.id,
        channel: job.channel,
        status: "running",
        message: mode === "plan"
            ? "Planning…"
            : mode === "ask"
                ? "Answering…"
                : "Starting Cursor agent…",
        progress: 5,
        mode,
    });
    const agent = await Agent.create(agentOptions(modelId, sdkMode, job.channel));
    if (isCancelled()) {
        emitCancelled();
        await disposeAgent(agent);
        return;
    }
    let runningEmitted = false;
    let lastTool = "";
    const planState = createPlanStreamState();
    const run = await agent.send(sendMessage, {
        ...sendOptions(modelId, sdkMode, job.channel),
        onDelta: ({ update }) => {
            if (isCancelled())
                return;
            if (update.type === "tool-call-started") {
                const tc = update.toolCall;
                const toolName = tc.type === "mcp" ? (tc.args.toolName ?? undefined) : undefined;
                if (toolName && toolName !== lastTool) {
                    lastTool = toolName;
                    runningEmitted = true;
                    emit({
                        type: "agent_job",
                        id: job.id,
                        channel: job.channel,
                        status: "running",
                        message: `Using ${toolName}…`,
                        progress: 10,
                        mode,
                    });
                }
            }
            const patch = handleInteractionUpdate(update, planState);
            if (patch.todos?.length || patch.markdown) {
                emitPlanProgress(job, emit, mode, planState, mode === "plan" ? "Updating plan…" : "Updating progress…");
            }
        },
    });
    setRunCancel(async () => {
        await run.cancel();
    });
    if (isCancelled()) {
        await run.cancel().catch(() => undefined);
        emitCancelled();
        await disposeAgent(agent);
        return;
    }
    const { summary } = await streamRun(job, run, emit, isCancelled, emitCancelled, mode, () => {
        if (!runningEmitted) {
            runningEmitted = true;
            emit({
                type: "agent_job",
                id: job.id,
                channel: job.channel,
                status: "running",
                message: "Running…",
                progress: 10,
                mode,
            });
        }
    }, planState);
    if (mode === "plan" && summary && !isCancelled()) {
        const plan = toPlanPayload(planState);
        const planText = plan.markdown || summary;
        setPlanSession({
            planJobId: job.id,
            channel: job.channel,
            cursorAgentId: agent.agentId,
            planText,
            planMarkdown: plan.markdown || undefined,
            planTodos: plan.todos.length ? plan.todos : undefined,
            model: modelId,
            strategy: job.strategy,
            createdAt: Date.now(),
        });
        emit({
            type: "agent_job",
            id: job.id,
            channel: job.channel,
            status: "completed",
            message: "Plan ready — review and click Build",
            progress: 100,
            mode: "plan",
            canBuild: true,
            cursorAgentId: agent.agentId,
            planJobId: job.id,
            plan: plan.markdown || plan.todos.length ? plan : undefined,
            planTodos: plan.todos.length ? plan.todos : undefined,
            result: formatJobResult(summary, "plan"),
        });
    }
    await disposeAgent(agent);
}
async function streamRun(job, run, emit, isCancelled, emitCancelled, mode, onStreamTick, planState) {
    const state = planState ?? createPlanStreamState();
    const timeout = setTimeout(() => {
        if (!isCancelled())
            void run.cancel().catch(() => undefined);
    }, config.jobTimeoutMs);
    try {
        logger.info(`Run started: ${run.id}`);
        for await (const event of run.stream()) {
            if (isCancelled())
                break;
            onStreamTick?.();
            const patch = handleSdkStreamEvent(event, state);
            if (patch.todos?.length || patch.markdown) {
                emitPlanProgress(job, emit, mode, state, job.action === "build"
                    ? "Building…"
                    : mode === "plan"
                        ? "Updating plan…"
                        : "Updating progress…");
            }
        }
        if (isCancelled()) {
            emitCancelled();
            return { summary: "", planState: state };
        }
        const result = await run.wait();
        if (result.status === "error") {
            emit({
                type: "agent_job",
                id: job.id,
                channel: job.channel,
                status: "error",
                message: `Agent run failed (${result.id})`,
                progress: 100,
                mode,
                planJobId: job.planJobId,
            });
            return { summary: "", planState: state };
        }
        const summary = typeof result.result === "string"
            ? result.result
            : JSON.stringify(result.result ?? "Done");
        if (job.action !== "build" && mode !== "plan") {
            emit({
                type: "agent_job",
                id: job.id,
                channel: job.channel,
                status: "completed",
                message: "Completed",
                progress: 100,
                mode,
                result: formatJobResult(summary, mode),
            });
        }
        else if (job.action === "build") {
            emit({
                type: "agent_job",
                id: job.id,
                channel: job.channel,
                status: "completed",
                message: "Build completed",
                progress: 100,
                mode: "agent",
                planJobId: job.planJobId,
                plan: state.markdown || state.todos.length ? toPlanPayload(state) : undefined,
                planTodos: state.todos.length ? [...state.todos] : undefined,
                result: formatJobResult(summary, "agent", "build"),
            });
        }
        return { summary, planState: state };
    }
    catch (error) {
        if (isCancelled()) {
            emitCancelled();
        }
        else if (error instanceof CursorAgentError) {
            emit({
                type: "agent_job",
                id: job.id,
                channel: job.channel,
                status: "error",
                message: error.message,
                progress: 100,
                mode,
                planJobId: job.planJobId,
            });
        }
        else {
            emit({
                type: "agent_job",
                id: job.id,
                channel: job.channel,
                status: "error",
                message: error instanceof Error ? error.message : String(error),
                progress: 100,
                mode,
                planJobId: job.planJobId,
            });
        }
        return { summary: "", planState: state };
    }
    finally {
        clearTimeout(timeout);
    }
}
