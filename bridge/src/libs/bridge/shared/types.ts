export type AgentJobStatus =
  | "queued"
  | "running"
  | "completed"
  | "error"
  | "cancelled";

export type BridgeKind = "cursor" | "openrouter" | "ollama";

export interface OllamaCredentials {
  baseUrl: string;
  apiKey?: string;
  model?: string;
}

export type ConversationMode = "agent" | "plan" | "ask";

export type BridgeJobAction = "prompt" | "build";

export type PlanTodoStatus = "pending" | "inProgress" | "completed" | "cancelled";

export interface PlanTodo {
  content: string;
  status: PlanTodoStatus;
}

export interface PlanPayload {
  markdown: string;
  todos: PlanTodo[];
}

export interface BridgeModelOption {
  id: string;
  label: string;
}

export interface BridgeInfo {
  bridgeId: string;
  bridgeKind: BridgeKind;
  bridgeLabel: string;
  defaultModel: string;
  models: BridgeModelOption[];
}

export interface BridgeRegisteredMessage {
  type: "bridge_registered";
  bridgeId: string;
  bridgeKind: BridgeKind;
  bridgeLabel: string;
}

export interface BridgesSnapshotMessage {
  type: "bridges_snapshot";
  channel: string;
  bridges: BridgeInfo[];
}

export interface BridgeStatusMessage {
  type: "bridge_status";
  available: boolean;
  channel: string;
  bridges?: Array<Pick<BridgeInfo, "bridgeId" | "bridgeKind" | "bridgeLabel">>;
}

export interface BridgeConfigMessage {
  type: "bridge_config";
  bridgeId: string;
  bridgeKind: BridgeKind;
  bridgeLabel: string;
  defaultModel: string;
  models: BridgeModelOption[];
  channel?: string;
}

export interface PromptImage {
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  data: string;
  name?: string;
}

export interface UserPromptMessage {
  type: "user_prompt";
  id: string;
  channel: string;
  bridgeId: string;
  text: string;
  strategy?: string;
  model?: string;
  mode?: ConversationMode;
  images?: PromptImage[];
}

export interface AgentBuildMessage {
  type: "agent_build";
  id: string;
  channel: string;
  bridgeId: string;
  planJobId: string;
  model?: string;
  /** User-edited plan from web UI UI (overrides session snapshot). */
  planText?: string;
}

export interface AgentJobCancelMessage {
  type: "agent_job_cancel";
  id: string;
  channel: string;
  bridgeId: string;
}

export interface AgentJobMessage {
  type: "agent_job";
  id: string;
  channel: string;
  bridgeId?: string;
  status: AgentJobStatus;
  message: string;
  progress?: number;
  result?: string;
  stepCount?: number;
  toolCount?: number;
  mode?: ConversationMode;
  cursorAgentId?: string;
  canBuild?: boolean;
  planJobId?: string;
  plan?: PlanPayload;
  planTodos?: PlanTodo[];
}

export interface BridgeJob {
  id: string;
  channel: string;
  text: string;
  strategy?: string;
  model?: string;
  mode?: ConversationMode;
  images?: PromptImage[];
  action?: BridgeJobAction;
  planJobId?: string;
  planText?: string;
}
