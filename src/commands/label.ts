import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { Label } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "name", header: "Name" },
  { key: "color", header: "Color" },
  { key: "description", header: "Description" },
  { key: "parent", header: "Parent" },
];

export function registerLabelCommands(program: Command): void {
  const cmd = program
    .command("label")
    .description("Manage project labels");

  cmd
    .command("list <project-id>")
    .description("List labels in a project")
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
        const res = await ctx.client.list<Label>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/labels/`,
          { cursor: opts.cursor, per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("create <project-id>")
    .description("Create a label")
    .requiredOption("-n, --name <name>", "Label name")
    .option("-c, --color <hex>", "Hex color")
    .option("-d, --description <text>", "Description")
    .option("--parent <id>", "Parent label ID")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, opts: {
        name: string;
        color?: string;
        description?: string;
        parent?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = { name: opts.name };
        if (opts.color) body.color = opts.color;
        if (opts.description) body.description = opts.description;
        if (opts.parent) body.parent = opts.parent;

        const label = await ctx.client.post<Label>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/labels/`,
          body
        );
        printSuccess(`Label "${label.name}" created.`);
        printOutput(label as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("view <project-id> <label-id>")
    .description("View label details")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, labelId: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const label = await ctx.client.get<Label>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/labels/${labelId}/`
        );
        printOutput(label as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("update <project-id> <label-id>")
    .description("Update a label")
    .option("-n, --name <name>", "New name")
    .option("-c, --color <hex>", "New color")
    .option("-d, --description <text>", "New description")
    .option("--parent <id>", "New parent label ID")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, labelId: string, opts: {
        name?: string;
        color?: string;
        description?: string;
        parent?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {};
        if (opts.name) body.name = opts.name;
        if (opts.color) body.color = opts.color;
        if (opts.description) body.description = opts.description;
        if (opts.parent) body.parent = opts.parent;

        const label = await ctx.client.patch<Label>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/labels/${labelId}/`,
          body
        );
        printSuccess(`Label "${label.name}" updated.`);
        printOutput(label as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("delete <project-id> <label-id>")
    .description("Delete a label")
    .action(
      withErrorHandler(async (projectId: string, labelId: string) => {
        const ctx = getContext();
        await ctx.client.delete(
          `/workspaces/${ctx.workspace}/projects/${projectId}/labels/${labelId}/`
        );
        printSuccess("Label deleted.");
      })
    );
}
