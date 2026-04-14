import { Command } from "commander";

export function createProgram(): Command {
  const program = new Command();

  program
    .name("monoplane")
    .description(
      "CLI for Plane project management — works with Plane Cloud and self-hosted instances"
    )
    .version("0.1.0");

  return program;
}
