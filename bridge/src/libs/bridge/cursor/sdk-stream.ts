import type { InteractionUpdate, SDKMessage } from "@cursor/sdk";
import type { PlanPayload, PlanTodo, PlanTodoStatus } from "../shared/types.js";

export interface PlanStreamState {
  markdown: string;
  todos: PlanTodo[];
}

const TODO_STATUSES = new Set<PlanTodoStatus>([
  "pending",
  "inProgress",
  "completed",
  "cancelled",
]);

export function createPlanStreamState(initial?: Partial<PlanStreamState>): PlanStreamState {
  return {
    markdown: initial?.markdown ?? "",
    todos: initial?.todos ? [...initial.todos] : [],
  };
}

export function toPlanPayload(state: PlanStreamState): PlanPayload {
  return {
    markdown: state.markdown,
    todos: [...state.todos],
  };
}

function normalizeTodoStatus(value: unknown): PlanTodoStatus {
  if (typeof value === "string" && TODO_STATUSES.has(value as PlanTodoStatus)) {
    return value as PlanTodoStatus;
  }
  return "pending";
}

function parseTodos(raw: unknown): PlanTodo[] {
  if (!Array.isArray(raw)) return [];
  const todos: PlanTodo[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const content = typeof record.content === "string" ? record.content.trim() : "";
    if (!content) continue;
    todos.push({
      content,
      status: normalizeTodoStatus(record.status),
    });
  }
  return todos;
}

function readPlanFromArgs(args: unknown): string | undefined {
  if (!args || typeof args !== "object") return undefined;
  const plan = (args as Record<string, unknown>).plan;
  return typeof plan === "string" ? plan : undefined;
}

function readTodosFromArgs(args: unknown): PlanTodo[] | undefined {
  if (!args || typeof args !== "object") return undefined;
  const todos = parseTodos((args as Record<string, unknown>).todos);
  return todos.length ? todos : undefined;
}

export function applyPlanPatch(
  state: PlanStreamState,
  patch: Partial<PlanPayload>
): boolean {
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

export function parseToolCallPatch(
  toolName: string,
  args: unknown
): Partial<PlanPayload> {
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

export function handleSdkStreamEvent(
  event: SDKMessage,
  state: PlanStreamState
): Partial<PlanPayload> {
  if (event.type !== "tool_call" || event.status !== "completed") {
    return {};
  }

  const patch = parseToolCallPatch(event.name, event.args);
  if (!Object.keys(patch).length) return {};
  applyPlanPatch(state, patch);
  return patch;
}

export function handleInteractionUpdate(
  update: InteractionUpdate,
  state: PlanStreamState
): Partial<PlanPayload> {
  if (update.type !== "tool-call-completed") return {};

  const toolCall = update.toolCall;
  if (!toolCall || typeof toolCall !== "object" || !("type" in toolCall)) {
    return {};
  }

  const type = (toolCall as { type?: string }).type;
  const args = (toolCall as { args?: unknown }).args;
  const patch = parseToolCallPatch(type ?? "", args);
  if (!Object.keys(patch).length) return {};
  applyPlanPatch(state, patch);
  return patch;
}
