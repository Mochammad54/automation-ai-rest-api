import type { ConversationMode, PromptImage } from "./types.js";

export interface AgentPromptInput {
  text: string;
  images?: PromptImage[];
}

export type AgentRunInput =
  | string
  | Array<{
      role: "user";
      content: Array<
        | { type: "text"; text: string }
        | { type: "file"; data: string; mediaType: string; filename?: string }
      >;
    }>;

const MODE_INSTRUCTIONS: Record<ConversationMode, string> = {
  agent: `Execute the user request using playwright_* MCP tools. Automate the connected browser or Electron app via CDP.`,
  plan: `You are in PLAN mode. Inspect the target app using read-only playwright_* tools (snapshot, screenshot, list_pages).
Produce a structured plan the user can review. Use createPlan and updateTodos.
Do NOT perform destructive edits until the user clicks Build.`,
  ask: `You are in ASK mode. Answer questions using read-only playwright_* tools. Do not modify the target app.`,
};

export function buildPlanBuildMessage(): string {
  return `Implement the approved plan using playwright_* tools step by step, then summarize what was done.`;
}

export function buildRevisedPlanBuildMessage(revisedPlan: string): string {
  return `The user revised the plan before building:\n\n${revisedPlan.trim()}\n\n${buildPlanBuildMessage()}`;
}

export function buildAgentPrompt(args: {
  channel: string;
  text: string;
  strategy?: string;
  images?: PromptImage[];
  mode?: ConversationMode;
  planText?: string;
}): AgentPromptInput {
  const mode: ConversationMode = args.mode ?? "agent";
  const userText = args.text.trim() || "Inspect the connected application and report its current state.";

  const planSection = args.planText
    ? `\nApproved plan to implement:\n${args.planText}\n`
    : "";

  const text = `You are a Playwright automation assistant. Use only MCP tools with the playwright_ prefix.

Channel (call playwright_join_channel first): ${args.channel}

Mode:
${MODE_INSTRUCTIONS[mode]}
${planSection}
User request:
${userText}

Workflow:
1. playwright_join_channel channel="${args.channel}"
2. playwright_connection_status — MUST show mode "cdp" (bukan "launch"). Jika "launch", stop dan minta user launch Electron di tab Targets.
3. playwright_list_pages + playwright_select_page — pilih window Order Pusat / app Electron
4. playwright_snapshot lalu interact (fill, click, wait_for)
5. playwright_screenshot untuk bukti
6. Summarize results in plain language`;

  return { text, images: args.images };
}

export function buildCursorSdkMessage(
  prompt: AgentPromptInput
): string | { text: string; images: Array<{ data: string; mimeType: string }> } {
  if (!prompt.images?.length) {
    return prompt.text;
  }

  return {
    text: prompt.text,
    images: prompt.images.map((image) => ({
      data: image.data,
      mimeType: image.mimeType,
    })),
  };
}
