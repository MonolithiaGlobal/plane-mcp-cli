import { Command } from "commander";
import { loadConfig, saveConfig } from "../lib/config.js";
import { printSuccess, printError, printOutput } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";

const ALLOWED_KEYS = ["defaults.output", "defaults.per_page"] as const;

export function registerConfigCommands(program: Command): void {
  const config = program
    .command("config")
    .description("Manage CLI configuration");

  config
    .command("set <key> <value>")
    .description("Set a config value")
    .addHelpText(
      "after",
      `\nConfigurable keys:\n  defaults.output     Output format: "table" or "json"\n  defaults.per_page   Results per page (1-100)`
    )
    .action(
      withErrorHandler(async (key: unknown, value: unknown) => {
        const k = key as string;
        const v = value as string;
        if (!ALLOWED_KEYS.includes(k as (typeof ALLOWED_KEYS)[number])) {
          printError(
            `Unknown config key "${k}". Allowed: ${ALLOWED_KEYS.join(", ")}`
          );
          process.exit(1);
        }

        const cfg = loadConfig();

        if (k === "defaults.output") {
          if (v !== "table" && v !== "json") {
            printError('Output format must be "table" or "json".');
            process.exit(1);
          }
          cfg.defaults.output = v;
        } else if (k === "defaults.per_page") {
          const n = parseInt(v, 10);
          if (isNaN(n) || n < 1 || n > 100) {
            printError("per_page must be a number between 1 and 100.");
            process.exit(1);
          }
          cfg.defaults.per_page = n;
        }

        saveConfig(cfg);
        printSuccess(`Set ${k} = ${v}`);
      })
    );

  config
    .command("get [key]")
    .description("Show config value(s)")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (key: unknown, opts: { json?: boolean }) => {
        const cfg = loadConfig();
        const format = opts.json ? "json" : "table";

        if (key) {
          const k = key as string;
          let val: unknown;
          if (k === "defaults.output") val = cfg.defaults.output;
          else if (k === "defaults.per_page") val = cfg.defaults.per_page;
          else if (k === "active_instance") val = cfg.active_instance;
          else {
            printError(
              `Unknown key "${k}". Try: defaults.output, defaults.per_page, active_instance`
            );
            process.exit(1);
          }

          if (format === "json") {
            printOutput({ [k]: val }, format);
          } else {
            console.log(`${k} = ${val}`);
          }
        } else {
          printOutput(
            {
              active_instance: cfg.active_instance,
              "defaults.output": cfg.defaults.output,
              "defaults.per_page": cfg.defaults.per_page,
            },
            format
          );
        }
      })
    );
}
