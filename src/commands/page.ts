import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { Page } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "name", header: "Name" },
  { key: "owned_by", header: "Owner" },
  { key: "is_locked", header: "Locked" },
  { key: "created_at", header: "Created" },
];

export function registerPageCommands(program: Command): void {
  const cmd = program
    .command("page")
    .description("Manage pages (workspace wiki and project pages)");

  cmd
    .command("list")
    .description("List workspace pages")
    .option("--project <id>", "List project pages instead of workspace pages")
    .option("--json", "Output as JSON")
    .option("--cursor <cursor>", "Pagination cursor")
    .option("--per-page <n>", "Results per page", "20")
    .action(
      withErrorHandler(async (opts: {
        project?: string;
        json?: boolean;
        cursor?: string;
        perPage?: string;
      }) => {
        const ctx = getContext(opts);
        const path = opts.project
          ? `/workspaces/${ctx.workspace}/projects/${opts.project}/pages/`
          : `/workspaces/${ctx.workspace}/pages/`;
        const res = await ctx.client.list<Page>(path, {
          cursor: opts.cursor,
          per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page,
        });
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("create")
    .description("Create a page")
    .requiredOption("-n, --name <name>", "Page name")
    .option("-d, --description <html>", "Page content (HTML)")
    .option("--project <id>", "Create as project page (omit for workspace page)")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (opts: {
        name: string;
        description?: string;
        project?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {
          name: opts.name,
        };
        if (opts.description) body.description_html = opts.description;

        const path = opts.project
          ? `/workspaces/${ctx.workspace}/projects/${opts.project}/pages/`
          : `/workspaces/${ctx.workspace}/pages/`;

        const page = await ctx.client.post<Page>(path, body);
        printSuccess(`Page "${page.name}" created.`);
        printOutput(page as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("view <page-id>")
    .description("View a page")
    .option("--project <id>", "Project page (omit for workspace page)")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (pageId: string, opts: { project?: string; json?: boolean }) => {
        const ctx = getContext(opts);
        const path = opts.project
          ? `/workspaces/${ctx.workspace}/projects/${opts.project}/pages/${pageId}/`
          : `/workspaces/${ctx.workspace}/pages/${pageId}/`;
        const page = await ctx.client.get<Page>(path);
        printOutput(page as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );
}
