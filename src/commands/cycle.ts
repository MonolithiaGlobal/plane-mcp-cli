import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { Cycle } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "name", header: "Name" },
  { key: "status", header: "Status" },
  { key: "start_date", header: "Start" },
  { key: "end_date", header: "End" },
  { key: "total_issues", header: "Total" },
  { key: "completed_issues", header: "Done" },
];

export function registerCycleCommands(program: Command): void {
  const cmd = program
    .command("cycle")
    .description("Manage cycles (sprints)");

  cmd
    .command("list <project-id>")
    .description("List cycles")
    .option("--json", "Output as JSON")
    .option("--view <view>", "Filter: current, upcoming, completed, draft, all")
    .option("--cursor <cursor>", "Pagination cursor")
    .option("--per-page <n>", "Results per page", "20")
    .action(
      withErrorHandler(async (projectId: string, opts: {
        json?: boolean;
        view?: string;
        cursor?: string;
        perPage?: string;
      }) => {
        const ctx = getContext(opts);
        const res = await ctx.client.list<Cycle>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/cycles/`,
          {
            cursor: opts.cursor,
            per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page,
            cycle_view: opts.view,
          }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("create <project-id>")
    .description("Create a cycle")
    .requiredOption("-n, --name <name>", "Cycle name")
    .option("-d, --description <text>", "Description")
    .option("--start-date <date>", "Start date (YYYY-MM-DD)")
    .option("--end-date <date>", "End date (YYYY-MM-DD)")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, opts: {
        name: string;
        description?: string;
        startDate?: string;
        endDate?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = { name: opts.name };
        if (opts.description) body.description = opts.description;
        if (opts.startDate) body.start_date = opts.startDate;
        if (opts.endDate) body.end_date = opts.endDate;

        const cycle = await ctx.client.post<Cycle>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/cycles/`,
          body
        );
        printSuccess(`Cycle "${cycle.name}" created.`);
        printOutput(cycle as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("view <project-id> <cycle-id>")
    .description("View cycle details")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, cycleId: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const cycle = await ctx.client.get<Cycle>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/cycles/${cycleId}/`
        );
        printOutput(cycle as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("update <project-id> <cycle-id>")
    .description("Update a cycle")
    .option("-n, --name <name>", "New name")
    .option("-d, --description <text>", "New description")
    .option("--start-date <date>", "New start date")
    .option("--end-date <date>", "New end date")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, cycleId: string, opts: {
        name?: string;
        description?: string;
        startDate?: string;
        endDate?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {};
        if (opts.name) body.name = opts.name;
        if (opts.description) body.description = opts.description;
        if (opts.startDate) body.start_date = opts.startDate;
        if (opts.endDate) body.end_date = opts.endDate;

        const cycle = await ctx.client.put<Cycle>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/cycles/${cycleId}/`,
          body
        );
        printSuccess(`Cycle "${cycle.name}" updated.`);
        printOutput(cycle as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("delete <project-id> <cycle-id>")
    .description("Delete a cycle")
    .action(
      withErrorHandler(async (projectId: string, cycleId: string) => {
        const ctx = getContext();
        await ctx.client.delete(
          `/workspaces/${ctx.workspace}/projects/${projectId}/cycles/${cycleId}/`
        );
        printSuccess("Cycle deleted.");
      })
    );

  cmd
    .command("add-issue <project-id> <cycle-id>")
    .description("Add work items to a cycle")
    .requiredOption("-i, --issues <ids...>", "Work item IDs to add")
    .action(
      withErrorHandler(async (projectId: string, cycleId: string, opts: { issues: string[] }) => {
        const ctx = getContext();
        await ctx.client.post(
          `/workspaces/${ctx.workspace}/projects/${projectId}/cycles/${cycleId}/cycle-issues/`,
          { issues: opts.issues }
        );
        printSuccess(`Added ${opts.issues.length} work item(s) to cycle.`);
      })
    );

  cmd
    .command("remove-issue <project-id> <cycle-id> <issue-id>")
    .description("Remove a work item from a cycle")
    .action(
      withErrorHandler(async (projectId: string, cycleId: string, issueId: string) => {
        const ctx = getContext();
        await ctx.client.delete(
          `/workspaces/${ctx.workspace}/projects/${projectId}/cycles/${cycleId}/cycle-issues/${issueId}/`
        );
        printSuccess("Work item removed from cycle.");
      })
    );

  cmd
    .command("archive <project-id> <cycle-id>")
    .description("Archive a cycle")
    .action(
      withErrorHandler(async (projectId: string, cycleId: string) => {
        const ctx = getContext();
        await ctx.client.post(
          `/workspaces/${ctx.workspace}/projects/${projectId}/cycles/${cycleId}/archive/`
        );
        printSuccess("Cycle archived.");
      })
    );

  cmd
    .command("unarchive <project-id> <cycle-id>")
    .description("Unarchive a cycle")
    .action(
      withErrorHandler(async (projectId: string, cycleId: string) => {
        const ctx = getContext();
        await ctx.client.post(
          `/workspaces/${ctx.workspace}/projects/${projectId}/cycles/${cycleId}/unarchive/`
        );
        printSuccess("Cycle unarchived.");
      })
    );
}
