import * as fs from "node:fs";
import * as path from "node:path";
import * as os from "node:os";
import TOML from "@iarna/toml";

// ── Types ────────────────────────────────────────────────────────────────

export interface Instance {
  name: string;
  url: string; // Full base URL including /api/v1
  api_key: string;
  workspace: string; // Default workspace slug
}

export interface Config {
  active_instance: string;
  defaults: {
    output: "table" | "json";
    per_page: number;
  };
  instances: Record<string, Instance>;
}

// ── Paths ────────────────────────────────────────────────────────────────

function getConfigDir(): string {
  const xdg = process.env.XDG_CONFIG_HOME;
  const base = xdg || path.join(os.homedir(), ".config");
  return path.join(base, "monoplane");
}

function getConfigPath(): string {
  return path.join(getConfigDir(), "config.toml");
}

// ── Default config ───────────────────────────────────────────────────────

function defaultConfig(): Config {
  return {
    active_instance: "",
    defaults: {
      output: "table",
      per_page: 20,
    },
    instances: {},
  };
}

// ── Read / Write ─────────────────────────────────────────────────────────

export function loadConfig(): Config {
  const configPath = getConfigPath();
  if (!fs.existsSync(configPath)) {
    return defaultConfig();
  }
  const raw = fs.readFileSync(configPath, "utf-8");
  const parsed = TOML.parse(raw);
  return mergeWithDefaults(parsed);
}

export function saveConfig(config: Config): void {
  const configDir = getConfigDir();
  fs.mkdirSync(configDir, { recursive: true });
  const content = TOML.stringify(config as unknown as TOML.JsonMap);
  fs.writeFileSync(getConfigPath(), content, "utf-8");
}

function mergeWithDefaults(parsed: TOML.JsonMap): Config {
  const def = defaultConfig();
  return {
    active_instance:
      (parsed.active_instance as string) || def.active_instance,
    defaults: {
      output:
        ((parsed.defaults as TOML.JsonMap)?.output as "table" | "json") ||
        def.defaults.output,
      per_page:
        ((parsed.defaults as TOML.JsonMap)?.per_page as number) ||
        def.defaults.per_page,
    },
    instances: (parsed.instances as unknown as Record<string, Instance>) || {},
  };
}

// ── Instance management ──────────────────────────────────────────────────

export function addInstance(
  config: Config,
  name: string,
  instance: Omit<Instance, "name">
): Config {
  config.instances[name] = { name, ...instance };
  if (!config.active_instance) {
    config.active_instance = name;
  }
  return config;
}

export function removeInstance(config: Config, name: string): Config {
  delete config.instances[name];
  if (config.active_instance === name) {
    const remaining = Object.keys(config.instances);
    config.active_instance = remaining[0] || "";
  }
  return config;
}

export function switchInstance(config: Config, name: string): Config {
  if (!config.instances[name]) {
    throw new Error(
      `Instance "${name}" not found. Run \`monoplane instance list\` to see available instances.`
    );
  }
  config.active_instance = name;
  return config;
}

export function getActiveInstance(config: Config): Instance {
  const name = config.active_instance;
  if (!name || !config.instances[name]) {
    throw new Error(
      "No active Plane instance configured. Run `monoplane instance add` first."
    );
  }
  return config.instances[name];
}

// ── Convenience ──────────────────────────────────────────────────────────

export function getOutputFormat(
  config: Config,
  jsonFlag?: boolean
): "table" | "json" {
  if (jsonFlag) return "json";
  return config.defaults.output;
}
