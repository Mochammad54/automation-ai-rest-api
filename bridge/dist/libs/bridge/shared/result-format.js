export function formatJobResult(text, mode, action) {
    const max = action === "build"
        ? 1_000
        : mode === "ask"
            ? 16_000
            : mode === "plan"
                ? 8_000
                : 4_000;
    if (text.length <= max)
        return text;
    return `${text.slice(0, max)}…`;
}
