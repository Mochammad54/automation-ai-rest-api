import type { BridgeJobAction, ConversationMode } from "./types.js";

export function formatJobResult(
  text: string,
  mode?: ConversationMode,
  action?: BridgeJobAction
): string {
  const max =
    action === "build"
      ? 1_000
      : mode === "ask"
        ? 16_000
        : mode === "plan"
          ? 8_000
          : 4_000;
  if (text.length <= max) return text;
  return `${text.slice(0, max)}…`;
}
