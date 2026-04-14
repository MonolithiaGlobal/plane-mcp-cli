import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { Activity } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "verb", header: "Action" },
  { key: "field", header: "Field" },
  { key: "old_value", header: "Old Value" },
  { key: "new_value", header: "New Value" },
  { key: "created_at", header: "When" },
];

export function registerActivityCommands(program: Command): void {
  const cmd = program
    .command("activity")
    .description("View work item activity history");

  cmd
    .command("list <project-id> <issue-id>")
    .description("List activity on a work item")
    .option("--json", "Output as JSON")
    .option("--cursor <cursor>", "Pagination cursor")
    .option("--per-page <n>", "Results per page", "20")
    .action(
      withErrorHandler(async (projectId: string, issueId: string, opts: {
        json?: boolean;
        cursor?: string;
        perPage?: string;
      }) => {
        const ctx = getContext(opts);
        const res = await ctx.client.list<Activity>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/activity/`,
          { cursor: opts.cursor, per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("view <project-id> <issue-id> <activity-id>")
    .description("View an activity entry")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, issueId: string, activityId: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const activity = await ctx.client.get<Activity>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/activity/${activityId}/`
        );
        printOutput(activity as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );
}
