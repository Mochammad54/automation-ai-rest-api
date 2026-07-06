const TODO_STATUSES = new Set([
    "pending",
    "inProgress",
    "completed",
    "cancelled",
]);
export function createPlanStreamState(initial) {
    return {
        markdown: initial?.markdown ?? "",
        todos: initial?.todos ? [...initial.todos] : [],
    };
}
export function toPlanPayload(state) {
    return {
        markdown: state.markdown,
        todos: [...state.todos],
    };
}
function normalizeTodoStatus(value) {
    if (typeof value === "string" && TODO_STATUSES.has(value)) {
        return value;
    }
    return "pending";
}
function parseTodos(raw) {
    if (!Array.isArray(raw))
        return [];
    const todos = [];
    for (const item of raw) {
        if (!item || typeof item !== "object")
            continue;
        const record = item;
        const content = typeof record.content === "string" ? record.content.trim() : "";
        if (!content)
            continue;
        todos.push({
            content,
            status: normalizeTodoStatus(record.status),
        });
    }
    return todos;
}
function readPlanFromArgs(args) {
    if (!args || typeof args !== "object")
        return undefined;
    const plan = args.plan;
    return typeof plan === "string" ? plan : undefined;
}
function readTodosFromArgs(args) {
    if (!args || typeof args !== "object")
        return undefined;
    const todos = parseTodos(args.todos);
    return todos.length ? todos : undefined;
}
export function applyPlanPatch(state, patch) {
    let changed = false;
    if (typeof patch.markdown === "string" && patch.markdown !== state.markdown) {
        state.markdown = patch.markdown;
        changed = true;
    }
    if (patch.todos?.length) {
        state.todos = [...patch.todos];
        changed = true;
    }
    return changed;
}
export function parseToolCallPatch(toolName, args) {
    if (toolName === "createPlan") {
        const markdown = readPlanFromArgs(args);
        return markdown ? { markdown } : {};
    }
    if (toolName === "updateTodos") {
        const todos = readTodosFromArgs(args);
        return todos ? { todos } : {};
    }
    return {};
}
export function handleSdkStreamEvent(event, state) {
    if (event.type !== "tool_call" || event.status !== "completed") {
        return {};
    }
    const patch = parseToolCallPatch(event.name, event.args);
    if (!Object.keys(patch).length)
        return {};
    applyPlanPatch(state, patch);
    return patch;
}
export function handleInteractionUpdate(update, state) {
    if (update.type !== "tool-call-completed")
        return {};
    const toolCall = update.toolCall;
    if (!toolCall || typeof toolCall !== "object" || !("type" in toolCall)) {
        return {};
    }
    const type = toolCall.type;
    const args = toolCall.args;
    const patch = parseToolCallPatch(type ?? "", args);
    if (!Object.keys(patch).length)
        return {};
    applyPlanPatch(state, patch);
    return patch;
}
