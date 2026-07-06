export function createLogger(name) {
    return {
        info: (msg) => console.log(`[${name}] ${msg}`),
        warn: (msg) => console.warn(`[${name}] ${msg}`),
        error: (msg) => console.error(`[${name}] ${msg}`),
    };
}
export const logger = createLogger('bridge');
