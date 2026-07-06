const TTL_MS = 24 * 60 * 60 * 1000;
const sessions = new Map();
function pruneExpired() {
    const cutoff = Date.now() - TTL_MS;
    for (const [id, session] of sessions) {
        if (session.createdAt < cutoff) {
            sessions.delete(id);
        }
    }
}
export function setPlanSession(session) {
    pruneExpired();
    sessions.set(session.planJobId, session);
}
export function getPlanSession(planJobId) {
    pruneExpired();
    return sessions.get(planJobId);
}
export function deletePlanSession(planJobId) {
    sessions.delete(planJobId);
}
export function patchPlanSession(planJobId, patch) {
    const session = getPlanSession(planJobId);
    if (!session)
        return false;
    sessions.set(planJobId, { ...session, ...patch });
    return true;
}
