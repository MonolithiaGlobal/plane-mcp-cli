import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { Module } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "name", header: "Name" },
  { key: "status", header: "Status" },
  { key: "start_date", header: "Start" },
  { key: "target_date", header: "Target" },
  { key: "total_issues", header: "Total" },
  { key: "completed_issues", header: "Done" },
];

export function registerModuleCommands(program: Command): void {
  const cmd = program
    .command("module")
    .description("Manage modules");

  cmd
    .command("list <project-id>")
    .description("List modules")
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
        const res = await ctx.client.list<Module>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/modules/`,
          { cursor: opts.cursor, per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("create <project-id>")
    .description("Create a module")
    .requiredOption("-n, --name <name>", "Module name")
    .option("-d, --description <text>", "Description")
    .option("-s, --status <status>", "Status: backlog, planned, in-progress, paused, completed, cancelled")
    .option("--start-date <date>", "Start date (YYYY-MM-DD)")
    .option("--target-date <date>", "Target date (YYYY-MM-DD)")
    .option("--lead <id>", "Lead user ID")
    .option("--members <ids...>", "Member user IDs")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, opts: {
        name: string;
        description?: string;
        status?: string;
        startDate?: string;
        targetDate?: string;
        lead?: string;
        members?: string[];
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = { name: opts.name };
        if (opts.description) body.description = opts.description;
        if (opts.status) body.status = opts.status;
        if (opts.startDate) body.start_date = opts.startDate;
        if (opts.targetDate) body.target_date = opts.targetDate;
        if (opts.lead) body.lead = opts.lead;
        if (opts.members) body.members = opts.members;

        const mod = await ctx.client.post<Module>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/modules/`,
          body
        );
        printSuccess(`Module "${mod.name}" created.`);
        printOutput(mod as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("view <project-id> <module-id>")
    .description("View module details")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, moduleId: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const mod = await ctx.client.get<Module>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/modules/${moduleId}/`
        );
        printOutput(mod as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("update <project-id> <module-id>")
    .description("Update a module")
    .option("-n, --name <name>", "New name")
    .option("-d, --description <text>", "New description")
    .option("-s, --status <status>", "New status")
    .option("--start-date <date>", "New start date")
    .option("--target-date <date>", "New target date")
    .option("--lead <id>", "New lead user ID")
    .option("--members <ids...>", "New member IDs")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, moduleId: string, opts: {
        name?: string;
        description?: string;
        status?: string;
        startDate?: string;
        targetDate?: string;
        lead?: string;
        members?: string[];
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {};
        if (opts.name) body.name = opts.name;
        if (opts.description) body.description = opts.description;
        if (opts.status) body.status = opts.status;
        if (opts.startDate) body.start_date = opts.startDate;
        if (opts.targetDate) body.target_date = opts.targetDate;
        if (opts.lead) body.lead = opts.lead;
        if (opts.members) body.members = opts.members;

        const mod = await ctx.client.patch<Module>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/modules/${moduleId}/`,
          body
        );
        printSuccess(`Module "${mod.name}" updated.`);
        printOutput(mod as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("delete <project-id> <module-id>")
    .description("Delete a module")
    .action(
      withErrorHandler(async (projectId: string, moduleId: string) => {
        const ctx = getContext();
        await ctx.client.delete(
          `/workspaces/${ctx.workspace}/projects/${projectId}/modules/${moduleId}/`
        );
        printSuccess("Module deleted.");
      })
    );

  cmd
    .command("add-issue <project-id> <module-id>")
    .description("Add work items to a module")
    .requiredOption("-i, --issues <ids...>", "Work item IDs to add")
    .action(
      withErrorHandler(async (projectId: string, moduleId: string, opts: { issues: string[] }) => {
        const ctx = getContext();
        await ctx.client.post(
          `/workspaces/${ctx.workspace}/projects/${projectId}/modules/${moduleId}/module-issues/`,
          { issues: opts.issues }
        );
        printSuccess(`Added ${opts.issues.length} work item(s) to module.`);
      })
    );

  cmd
    .command("remove-issue <project-id> <module-id> <issue-id>")
    .description("Remove a work item from a module")
    .action(
      withErrorHandler(async (projectId: string, moduleId: string, issueId: string) => {
        const ctx = getContext();
        await ctx.client.delete(
          `/workspaces/${ctx.workspace}/projects/${projectId}/modules/${moduleId}/module-issues/${issueId}/`
        );
        printSuccess("Work item removed from module.");
      })
    );

  cmd
    .command("archive <project-id> <module-id>")
    .description("Archive a module")
    .action(
      withErrorHandler(async (projectId: string, moduleId: string) => {
        const ctx = getContext();
        await ctx.client.post(
          `/workspaces/${ctx.workspace}/projects/${projectId}/modules/${moduleId}/archive/`
        );
        printSuccess("Module archived.");
      })
    );

  cmd
    .command("unarchive <project-id> <module-id>")
    .description("Unarchive a module")
    .action(
      withErrorHandler(async (projectId: string, moduleId: string) => {
        const ctx = getContext();
        await ctx.client.post(
          `/workspaces/${ctx.workspace}/projects/${projectId}/modules/${moduleId}/unarchive/`
        );
        printSuccess("Module unarchived.");
      })
    );
}
