import type { PlanTodo } from "./types.js";

export interface PlanSession {
  planJobId: string;
  channel: string;
  cursorAgentId?: string;
  planText: string;
  planMarkdown?: string;
  planTodos?: PlanTodo[];
  model?: string;
  strategy?: string;
  createdAt: number;
}

const TTL_MS = 24 * 60 * 60 * 1000;
const sessions = new Map<string, PlanSession>();

function pruneExpired(): void {
  const cutoff = Date.now() - TTL_MS;
  for (const [id, session] of sessions) {
    if (session.createdAt < cutoff) {
      sessions.delete(id);
    }
  }
}

export function setPlanSession(session: PlanSession): void {
  pruneExpired();
  sessions.set(session.planJobId, session);
}

export function getPlanSession(planJobId: string): PlanSession | undefined {
  pruneExpired();
  return sessions.get(planJobId);
}

export function deletePlanSession(planJobId: string): void {
  sessions.delete(planJobId);
}

export function patchPlanSession(
  planJobId: string,
  patch: Partial<Pick<PlanSession, "planText" | "planMarkdown" | "planTodos">>
): boolean {
  const session = getPlanSession(planJobId);
  if (!session) return false;
  sessions.set(planJobId, { ...session, ...patch });
  return true;
}
