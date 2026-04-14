import { Command } from "commander";
import * as readline from "node:readline/promises";
import {
  loadConfig,
  saveConfig,
  addInstance,
  removeInstance,
  switchInstance,
} from "../lib/config.js";
import { probeInstance, normalizeBaseUrl } from "../lib/url.js";
import { printSuccess, printError, printOutput, printWarning } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";

export function registerInstanceCommands(program: Command): void {
  const instance = program
    .command("instance")
    .description("Manage Plane instances (cloud or self-hosted)");

  instance
    .command("add")
    .description("Register a new Plane instance")
    .option("-n, --name <name>", "Instance name (e.g., 'work', 'personal')")
    .option("-u, --url <url>", "Instance URL or domain")
    .option("-k, --key <api-key>", "API key")
    .option("-w, --workspace <slug>", "Default workspace slug")
    .action(
      withErrorHandler(async (opts: {
        name?: string;
        url?: string;
        key?: string;
        workspace?: string;
      }) => {
        const rl = readline.createInterface({
          input: process.stdin,
          output: process.stderr,
        });

        const name =
          opts.name || (await rl.question("Instance name (e.g., work): "));
        if (!name.trim()) {
          printError("Instance name is required.");
          rl.close();
          process.exit(1);
        }

        const urlInput =
          opts.url ||
          (await rl.question(
            "Plane URL or domain (e.g., plane.mycompany.com or api.plane.so): "
          ));
        if (!urlInput.trim()) {
          printError("URL is required.");
          rl.close();
          process.exit(1);
        }

        const apiKey =
          opts.key || (await rl.question("API key: "));
        if (!apiKey.trim()) {
          printError("API key is required.");
          rl.close();
          process.exit(1);
        }

        const workspace =
          opts.workspace ||
          (await rl.question("Default workspace slug: "));
        if (!workspace.trim()) {
          printError("Workspace slug is required.");
          rl.close();
          process.exit(1);
        }

        rl.close();

        // Probe the instance
        console.error(`Checking connectivity to ${urlInput}...`);
        const probe = await probeInstance(urlInput);

        if (!probe.ok) {
          printWarning(
            `Could not reach ${probe.baseUrl}. The instance will be saved anyway — you can fix the URL later.`
          );
        } else {
          printSuccess(`Connected to ${probe.baseUrl}`);
        }

        const config = loadConfig();
        if (config.instances[name.trim()]) {
          printWarning(
            `Instance "${name.trim()}" already exists and will be overwritten.`
          );
        }

        addInstance(config, name.trim(), {
          url: probe.baseUrl,
          api_key: apiKey.trim(),
          workspace: workspace.trim(),
        });
        saveConfig(config);
        printSuccess(
          `Instance "${name.trim()}" added.${
            config.active_instance === name.trim()
              ? " (set as active)"
              : ""
          }`
        );
      })
    );

  instance
    .command("list")
    .description("List all configured instances")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (opts: { json?: boolean }) => {
        const config = loadConfig();
        const instances = Object.values(config.instances).map((inst) => ({
          name: inst.name,
          url: inst.url,
          workspace: inst.workspace,
          active: inst.name === config.active_instance ? "→" : "",
          has_key: inst.api_key ? "yes" : "no",
        }));

        if (instances.length === 0) {
          printError(
            "No instances configured. Run `monoplane instance add` to get started."
          );
          return;
        }

        const format = opts.json ? "json" : "table";
        printOutput(instances, format, [
          { key: "active", header: "" },
          { key: "name", header: "Name" },
          { key: "url", header: "URL" },
          { key: "workspace", header: "Workspace" },
          { key: "has_key", header: "API Key" },
        ]);
      })
    );

  instance
    .command("switch <name>")
    .description("Switch the active Plane instance")
    .action(
      withErrorHandler(async (name: unknown) => {
        const config = loadConfig();
        try {
          switchInstance(config, name as string);
        } catch (err) {
          printError((err as Error).message);
          process.exit(1);
        }
        saveConfig(config);
        const inst = config.instances[name as string];
        printSuccess(
          `Switched to "${name}" (${inst.url}, workspace: ${inst.workspace})`
        );
      })
    );

  instance
    .command("remove <name>")
    .description("Remove a configured instance")
    .action(
      withErrorHandler(async (name: unknown) => {
        const config = loadConfig();
        if (!config.instances[name as string]) {
          printError(`Instance "${name}" not found.`);
          process.exit(1);
        }
        removeInstance(config, name as string);
        saveConfig(config);
        printSuccess(`Instance "${name}" removed.`);
        if (config.active_instance && config.active_instance !== name) {
          console.error(`Active instance is now "${config.active_instance}".`);
        } else if (!config.active_instance) {
          printWarning("No active instance remaining. Run `monoplane instance add`.");
        }
      })
    );

  instance
    .command("update <name>")
    .description("Update an existing instance")
    .option("-u, --url <url>", "New URL or domain")
    .option("-k, --key <api-key>", "New API key")
    .option("-w, --workspace <slug>", "New workspace slug")
    .action(
      withErrorHandler(async (name: unknown, opts: {
        url?: string;
        key?: string;
        workspace?: string;
      }) => {
        const config = loadConfig();
        const inst = config.instances[name as string];
        if (!inst) {
          printError(`Instance "${name}" not found.`);
          process.exit(1);
        }

        if (opts.url) {
          inst.url = normalizeBaseUrl(opts.url);
        }
        if (opts.key) {
          inst.api_key = opts.key.trim();
        }
        if (opts.workspace) {
          inst.workspace = opts.workspace.trim();
        }

        saveConfig(config);
        printSuccess(`Instance "${name}" updated.`);
      })
    );
}
