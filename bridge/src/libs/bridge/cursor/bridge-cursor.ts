#!/usr/bin/env node
import '../../../load-env.js';
// Preload — @cursor/sdk expects this package at runtime (not declared as a prod dep)
import "@connectrpc/connect-node";
import "@connectrpc/connect";
import { createLogger, logger } from "../../../libs/logger.js";
import { startBridgeJob } from "./agent-runner.js";
import config from "./config.js";
import { BridgeWsClient } from "./ws-client.js";
import { JobQueue } from "../shared/queue.js";

const log = createLogger("bridge-cursor");

async function main(): Promise<void> {
  log.info(`Bridge-cursor starting (MCP: ${config.playwrightMcpPath})`);

  let wsClient: BridgeWsClient;

  const queue = new JobQueue(
    (msg) => wsClient.emitJob(msg),
    config.maxConcurrentPerChannel,
    startBridgeJob
  );

  wsClient = new BridgeWsClient({
    onUserPrompt: (msg) => queue.enqueueFromMessage(msg),
    onAgentBuild: (msg) => queue.enqueueFromBuild(msg),
    onJobCancel: (msg) => {
      void queue.cancel(msg.id, msg.channel);
    },
  });

  wsClient.connect();
  await wsClient.whenReady();

  if (!config.cursorApiKey) {
    log.info(
      "No CURSOR_API_KEY in env — waiting for API key from web UI credentials panel"
    );
  }

  process.on("SIGINT", () => process.exit(0));
  process.on("SIGTERM", () => process.exit(0));
}

main().catch((err) => {
  logger.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
