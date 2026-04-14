import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { State } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "name", header: "Name" },
  { key: "color", header: "Color" },
  { key: "group", header: "Group" },
  { key: "sequence", header: "Order" },
  { key: "default", header: "Default" },
];

export function registerStateCommands(program: Command): void {
  const cmd = program
    .command("state")
    .description("Manage work item states");

  cmd
    .command("list <project-id>")
    .description("List states in a project")
    .option("--json", "Output as JSON")
    .option("--cursor <cursor>", "Pagination cursor")
    .option("--per-page <n>", "Results per page", "20")
    .action(
      withErrorHandler(async (projectId: string, opts: {
        json?: boolean;
        cursor?: string;
        perPage?: string;
      }) => {
        const ctx = getContext(opts);
        const res = await ctx.client.list<State>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/states/`,
          { cursor: opts.cursor, per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("create <project-id>")
    .description("Create a state")
    .requiredOption("-n, --name <name>", "State name")
    .requiredOption("-c, --color <hex>", "Hex color (e.g., #ff0000)")
    .option("-g, --group <group>", "Group: backlog, unstarted, started, completed, cancelled, triage")
    .option("-d, --description <text>", "Description")
    .option("--sequence <n>", "Display order")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, opts: {
        name: string;
        color: string;
        group?: string;
        description?: string;
        sequence?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {
          name: opts.name,
          color: opts.color,
        };
        if (opts.group) body.group = opts.group;
        if (opts.description) body.description = opts.description;
        if (opts.sequence) body.sequence = parseFloat(opts.sequence);

        const state = await ctx.client.post<State>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/states/`,
          body
        );
        printSuccess(`State "${state.name}" created.`);
        printOutput(state as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("view <project-id> <state-id>")
    .description("View state details")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, stateId: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const state = await ctx.client.get<State>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/states/${stateId}/`
        );
        printOutput(state as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("update <project-id> <state-id>")
    .description("Update a state")
    .option("-n, --name <name>", "New name")
    .option("-c, --color <hex>", "New color")
    .option("-g, --group <group>", "New group")
    .option("-d, --description <text>", "New description")
    .option("--sequence <n>", "New display order")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, stateId: string, opts: {
        name?: string;
        color?: string;
        group?: string;
        description?: string;
        sequence?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {};
        if (opts.name) body.name = opts.name;
        if (opts.color) body.color = opts.color;
        if (opts.group) body.group = opts.group;
        if (opts.description) body.description = opts.description;
        if (opts.sequence) body.sequence = parseFloat(opts.sequence);

        const state = await ctx.client.patch<State>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/states/${stateId}/`,
          body
        );
        printSuccess(`State "${state.name}" updated.`);
        printOutput(state as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("delete <project-id> <state-id>")
    .description("Delete a state")
    .action(
      withErrorHandler(async (projectId: string, stateId: string) => {
        const ctx = getContext();
        await ctx.client.delete(
          `/workspaces/${ctx.workspace}/projects/${projectId}/states/${stateId}/`
        );
        printSuccess("State deleted.");
      })
    );
}
