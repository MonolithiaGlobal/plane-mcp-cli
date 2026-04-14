import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { Project } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const COLUMNS: ColumnDef[] = [
  { key: "identifier", header: "ID" },
  { key: "name", header: "Name" },
  { key: "description", header: "Description" },
  { key: "total_members", header: "Members" },
  { key: "network", header: "Network", formatter: (v) => (v === 2 ? "public" : "secret") },
  { key: "created_at", header: "Created" },
];

export function registerProjectCommands(program: Command): void {
  const cmd = program
    .command("project")
    .description("Manage projects");

  cmd
    .command("list")
    .description("List all projects in the workspace")
    .option("--json", "Output as JSON")
    .option("--cursor <cursor>", "Pagination cursor")
    .option("--per-page <n>", "Results per page", "20")
    .option("--order-by <field>", "Sort field")
    .action(
      withErrorHandler(async (opts: {
        json?: boolean;
        cursor?: string;
        perPage?: string;
        orderBy?: string;
      }) => {
        const ctx = getContext(opts);
        const res = await ctx.client.list<Project>(
          `/workspaces/${ctx.workspace}/projects/`,
          {
            cursor: opts.cursor,
            per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page,
            order_by: opts.orderBy,
          }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("create")
    .description("Create a new project")
    .requiredOption("-n, --name <name>", "Project name")
    .requiredOption("-i, --identifier <id>", "Project identifier (e.g., PROJ)")
    .option("-d, --description <text>", "Description")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (opts: {
        name: string;
        identifier: string;
        description?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {
          name: opts.name,
          identifier: opts.identifier.toUpperCase(),
        };
        if (opts.description) body.description = opts.description;

        const project = await ctx.client.post<Project>(
          `/workspaces/${ctx.workspace}/projects/`,
          body
        );
        printSuccess(`Project "${project.name}" (${project.identifier}) created.`);
        printOutput(project as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("view <project-id>")
    .description("View project details")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const project = await ctx.client.get<Project>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/`
        );
        printOutput(project as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("update <project-id>")
    .description("Update a project")
    .option("-n, --name <name>", "New name")
    .option("-d, --description <text>", "New description")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, opts: {
        name?: string;
        description?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {};
        if (opts.name) body.name = opts.name;
        if (opts.description) body.description = opts.description;

        const project = await ctx.client.patch<Project>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/`,
          body
        );
        printSuccess(`Project "${project.name}" updated.`);
        printOutput(project as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("delete <project-id>")
    .description("Delete a project")
    .action(
      withErrorHandler(async (projectId: string) => {
        const ctx = getContext();
        await ctx.client.delete(`/workspaces/${ctx.workspace}/projects/${projectId}/`);
        printSuccess("Project deleted.");
      })
    );

  cmd
    .command("archive <project-id>")
    .description("Archive a project")
    .action(
      withErrorHandler(async (projectId: string) => {
        const ctx = getContext();
        await ctx.client.post(`/workspaces/${ctx.workspace}/projects/${projectId}/archive/`);
        printSuccess("Project archived.");
      })
    );

  cmd
    .command("unarchive <project-id>")
    .description("Unarchive a project")
    .action(
      withErrorHandler(async (projectId: string) => {
        const ctx = getContext();
        await ctx.client.post(`/workspaces/${ctx.workspace}/projects/${projectId}/unarchive/`);
        printSuccess("Project unarchived.");
      })
    );
}
