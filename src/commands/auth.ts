import { Command } from "commander";
import * as readline from "node:readline/promises";
import { PlaneClient } from "../lib/client.js";
import { loadConfig, saveConfig, getActiveInstance } from "../lib/config.js";
import { printSuccess, printError, printOutput } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";

export function registerAuthCommands(program: Command): void {
  const auth = program
    .command("auth")
    .description("Manage authentication");

  auth
    .command("login")
    .description("Set API key for the active Plane instance")
    .option("-k, --key <api-key>", "API key (omit to enter interactively)")
    .action(
      withErrorHandler(async (opts: { key?: string }) => {
        const config = loadConfig();
        const instanceName = config.active_instance;
        if (!instanceName || !config.instances[instanceName]) {
          printError(
            "No active instance configured. Run `monoplane instance add` first."
          );
          process.exit(1);
        }

        let apiKey = opts.key;
        if (!apiKey) {
          const rl = readline.createInterface({
            input: process.stdin,
            output: process.stderr,
          });
          apiKey = await rl.question("Enter your Plane API key: ");
          rl.close();
        }

        if (!apiKey || apiKey.trim().length === 0) {
          printError("API key cannot be empty.");
          process.exit(1);
        }

        apiKey = apiKey.trim();

        // Verify the key works
        const instance = config.instances[instanceName];
        const client = new PlaneClient(instance.url, apiKey);
        try {
          await client.get("/users/me/");
        } catch {
          printError(
            "Could not authenticate with that API key. Check that it's correct and the instance is reachable."
          );
          process.exit(1);
        }

        config.instances[instanceName].api_key = apiKey;
        saveConfig(config);
        printSuccess(`API key saved for instance "${instanceName}".`);
      })
    );

  auth
    .command("status")
    .description("Show current authentication status")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (opts: { json?: boolean }) => {
        const config = loadConfig();
        if (!config.active_instance || !config.instances[config.active_instance]) {
          printError("No active instance. Run `monoplane instance add` first.");
          process.exit(1);
        }

        const instance = getActiveInstance(config);
        const client = new PlaneClient(instance.url, instance.api_key);

        try {
          const user = await client.get<Record<string, unknown>>("/users/me/");
          const format = opts.json ? "json" : "table";
          printOutput(
            {
              instance: instance.name,
              url: instance.url,
              workspace: instance.workspace,
              user: user.display_name || user.email || user.id,
              email: user.email,
              authenticated: true,
            },
            format
          );
        } catch {
          printOutput(
            {
              instance: instance.name,
              url: instance.url,
              workspace: instance.workspace,
              authenticated: false,
            },
            opts.json ? "json" : "table"
          );
        }
      })
    );

  // ── `monoplane me` shortcut ─────────────────────────────────────────

  program
    .command("me")
    .description("Show current authenticated user")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (opts: { json?: boolean }) => {
        const config = loadConfig();
        const instance = getActiveInstance(config);
        const client = new PlaneClient(instance.url, instance.api_key);
        const user = await client.get<Record<string, unknown>>("/users/me/");
        const format = opts.json ? "json" : "table";
        printOutput(user, format);
      })
    );
}
