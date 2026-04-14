import { Command } from "commander";
import { registerAuthCommands } from "./commands/auth.js";
import { registerInstanceCommands } from "./commands/instance.js";
import { registerConfigCommands } from "./commands/config-cmd.js";

export function createProgram(): Command {
  const program = new Command();

  program
    .name("monoplane")
    .description(
      "CLI for Plane project management — works with Plane Cloud and self-hosted instances"
    )
    .version("0.1.0");

  registerAuthCommands(program);
  registerInstanceCommands(program);
  registerConfigCommands(program);

  return program;
}
