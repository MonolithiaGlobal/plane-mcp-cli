import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { IntakeIssue } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const STATUS_MAP: Record<number, string> = {
  [-2]: "Pending",
  [-1]: "Rejected",
  0: "Snoozed",
  1: "Accepted",
  2: "Duplicate",
};

const COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "name", header: "Name" },
  { key: "priority", header: "Priority" },
  { key: "status", header: "Status", formatter: (v) => STATUS_MAP[v as number] || String(v) },
  { key: "source", header: "Source" },
  { key: "created_at", header: "Created" },
];

export function registerIntakeCommands(program: Command): void {
  const cmd = program
    .command("intake")
    .description("Manage intake issues (triage inbox)");

  cmd
    .command("list <project-id>")
    .description("List intake issues")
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
        const res = await ctx.client.list<IntakeIssue>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/intake-issues/`,
          { cursor: opts.cursor, per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("create <project-id>")
    .description("Create an intake issue")
    .requiredOption("-n, --name <name>", "Issue title")
    .option("-d, --description <html>", "Description (HTML)")
    .option("-p, --priority <priority>", "Priority: urgent, high, medium, low, none")
    .option("-s, --source <source>", "Source identifier")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, opts: {
        name: string;
        description?: string;
        priority?: string;
        source?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = { name: opts.name };
        if (opts.description) body.description_html = opts.description;
        if (opts.priority) body.priority = opts.priority;
        if (opts.source) body.source = opts.source;

        const issue = await ctx.client.post<IntakeIssue>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/intake-issues/`,
          body
        );
        printSuccess(`Intake issue "${issue.name}" created.`);
        printOutput(issue as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("view <project-id> <intake-id>")
    .description("View an intake issue")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, intakeId: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const issue = await ctx.client.get<IntakeIssue>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/intake-issues/${intakeId}/`
        );
        printOutput(issue as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("update <project-id> <intake-id>")
    .description("Update an intake issue (e.g., accept/reject)")
    .option("-n, --name <name>", "New title")
    .option("-s, --status <status>", "New status: -2 (Pending), -1 (Rejected), 0 (Snoozed), 1 (Accepted), 2 (Duplicate)")
    .option("-p, --priority <priority>", "New priority")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, intakeId: string, opts: {
        name?: string;
        status?: string;
        priority?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {};
        if (opts.name) body.name = opts.name;
        if (opts.status) body.status = parseInt(opts.status, 10);
        if (opts.priority) body.priority = opts.priority;

        const issue = await ctx.client.patch<IntakeIssue>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/intake-issues/${intakeId}/`,
          body
        );
        printSuccess(`Intake issue "${issue.name}" updated.`);
        printOutput(issue as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("delete <project-id> <intake-id>")
    .description("Delete an intake issue")
    .action(
      withErrorHandler(async (projectId: string, intakeId: string) => {
        const ctx = getContext();
        await ctx.client.delete(
          `/workspaces/${ctx.workspace}/projects/${projectId}/intake-issues/${intakeId}/`
        );
        printSuccess("Intake issue deleted.");
      })
    );
}
