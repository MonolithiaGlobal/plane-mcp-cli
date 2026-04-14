import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { Estimate } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "name", header: "Name" },
  { key: "description", header: "Description" },
  { key: "type", header: "Type" },
  { key: "created_at", header: "Created" },
];

export function registerEstimateCommands(program: Command): void {
  const cmd = program
    .command("estimate")
    .description("Manage estimates");

  cmd
    .command("list <project-id>")
    .description("List estimates in a project")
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
        const res = await ctx.client.list<Estimate>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/estimates/`,
          { cursor: opts.cursor, per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("create <project-id>")
    .description("Create an estimate")
    .requiredOption("-n, --name <name>", "Estimate name")
    .option("-d, --description <text>", "Description")
    .option("-t, --type <type>", "Type: categories, points, time", "points")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, opts: {
        name: string;
        description?: string;
        type?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {
          name: opts.name,
          type: opts.type || "points",
        };
        if (opts.description) body.description = opts.description;

        const estimate = await ctx.client.post<Estimate>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/estimates/`,
          body
        );
        printSuccess(`Estimate "${estimate.name}" created.`);
        printOutput(estimate as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("view <project-id> <estimate-id>")
    .description("View an estimate")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, estimateId: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const estimate = await ctx.client.get<Estimate>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/estimates/${estimateId}/`
        );
        printOutput(estimate as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("update <project-id> <estimate-id>")
    .description("Update an estimate")
    .option("-n, --name <name>", "New name")
    .option("-d, --description <text>", "New description")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, estimateId: string, opts: {
        name?: string;
        description?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {};
        if (opts.name) body.name = opts.name;
        if (opts.description) body.description = opts.description;

        const estimate = await ctx.client.patch<Estimate>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/estimates/${estimateId}/`,
          body
        );
        printSuccess(`Estimate "${estimate.name}" updated.`);
        printOutput(estimate as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("delete <project-id> <estimate-id>")
    .description("Delete an estimate")
    .action(
      withErrorHandler(async (projectId: string, estimateId: string) => {
        const ctx = getContext();
        await ctx.client.delete(
          `/workspaces/${ctx.workspace}/projects/${projectId}/estimates/${estimateId}/`
        );
        printSuccess("Estimate deleted.");
      })
    );
}
