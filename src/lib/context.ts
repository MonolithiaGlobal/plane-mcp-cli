import { PlaneClient } from "./client.js";
import {
  loadConfig,
  getActiveInstance,
  getOutputFormat,
  type Config,
  type Instance,
} from "./config.js";
import type { OutputFormat } from "./output.js";

export interface CommandContext {
  client: PlaneClient;
  config: Config;
  instance: Instance;
  outputFormat: OutputFormat;
  workspace: string;
}

/**
 * Build a command context from the current config.
 * Every resource command should call this at the start.
 */
export function getContext(opts: { json?: boolean } = {}): CommandContext {
  const config = loadConfig();
  const instance = getActiveInstance(config);
  const client = new PlaneClient(instance.url, instance.api_key);
  const outputFormat = getOutputFormat(config, opts.json);

  return {
    client,
    config,
    instance,
    outputFormat,
    workspace: instance.workspace,
  };
}
