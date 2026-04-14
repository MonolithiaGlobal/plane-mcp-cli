import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { WorkItem } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const COLUMNS: ColumnDef[] = [
  { key: "sequence_id", header: "Seq" },
  { key: "name", header: "Name" },
  { key: "priority", header: "Priority" },
  { key: "state", header: "State" },
  { key: "assignees", header: "Assignees" },
  { key: "target_date", header: "Due" },
];

const DETAIL_COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "sequence_id", header: "Sequence" },
  { key: "name", header: "Name" },
  { key: "description_stripped", header: "Description" },
  { key: "priority", header: "Priority" },
  { key: "state", header: "State" },
  { key: "assignees", header: "Assignees" },
  { key: "labels", header: "Labels" },
  { key: "start_date", header: "Start Date" },
  { key: "target_date", header: "Due Date" },
  { key: "estimate_point", header: "Estimate" },
  { key: "parent", header: "Parent" },
  { key: "is_draft", header: "Draft" },
  { key: "created_at", header: "Created" },
  { key: "updated_at", header: "Updated" },
];

export function registerIssueCommands(program: Command): void {
  const cmd = program
    .command("issue")
    .description("Manage work items (issues)");

  cmd
    .command("list <project-id>")
    .description("List work items in a project")
    .option("--json", "Output as JSON")
    .option("--cursor <cursor>", "Pagination cursor")
    .option("--per-page <n>", "Results per page", "20")
    .option("--order-by <field>", "Sort field (prefix - for desc)")
    .option("--expand <fields>", "Expand related fields (e.g., state,assignees,labels)")
    .action(
      withErrorHandler(async (projectId: string, opts: {
        json?: boolean;
        cursor?: string;
        perPage?: string;
        orderBy?: string;
        expand?: string;
      }) => {
        const ctx = getContext(opts);
        const res = await ctx.client.list<WorkItem>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/`,
          {
            cursor: opts.cursor,
            per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page,
            order_by: opts.orderBy,
            expand: opts.expand,
          }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("create <project-id>")
    .description("Create a work item")
    .requiredOption("-n, --name <name>", "Work item title")
    .option("-d, --description <html>", "Description (HTML)")
    .option("-p, --priority <priority>", "Priority: urgent, high, medium, low, none")
    .option("-s, --state <state-id>", "State ID")
    .option("-a, --assignees <ids...>", "Assignee user IDs")
    .option("-l, --labels <ids...>", "Label IDs")
    .option("--parent <id>", "Parent work item ID")
    .option("--start-date <date>", "Start date (YYYY-MM-DD)")
    .option("--target-date <date>", "Due date (YYYY-MM-DD)")
    .option("--estimate <points>", "Estimate points")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, opts: {
        name: string;
        description?: string;
        priority?: string;
        state?: string;
        assignees?: string[];
        labels?: string[];
        parent?: string;
        startDate?: string;
        targetDate?: string;
        estimate?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = { name: opts.name };
        if (opts.description) body.description_html = opts.description;
        if (opts.priority) body.priority = opts.priority;
        if (opts.state) body.state = opts.state;
        if (opts.assignees) body.assignees = opts.assignees;
        if (opts.labels) body.labels = opts.labels;
        if (opts.parent) body.parent = opts.parent;
        if (opts.startDate) body.start_date = opts.startDate;
        if (opts.targetDate) body.target_date = opts.targetDate;
        if (opts.estimate) body.estimate_point = opts.estimate;

        const item = await ctx.client.post<WorkItem>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/`,
          body
        );
        printSuccess(`Work item "${item.name}" created (seq: ${item.sequence_id}).`);
        printOutput(item as unknown as Record<string, unknown>, ctx.outputFormat, DETAIL_COLUMNS);
      })
    );

  cmd
    .command("view <project-id> <issue-id>")
    .description("View work item details")
    .option("--json", "Output as JSON")
    .option("--expand <fields>", "Expand related fields")
    .action(
      withErrorHandler(async (projectId: string, issueId: string, opts: {
        json?: boolean;
        expand?: string;
      }) => {
        const ctx = getContext(opts);
        let path = `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/`;
        if (opts.expand) path += `?expand=${opts.expand}`;
        const item = await ctx.client.get<WorkItem>(path);
        printOutput(item as unknown as Record<string, unknown>, ctx.outputFormat, DETAIL_COLUMNS);
      })
    );

  cmd
    .command("update <project-id> <issue-id>")
    .description("Update a work item")
    .option("-n, --name <name>", "New title")
    .option("-d, --description <html>", "New description (HTML)")
    .option("-p, --priority <priority>", "New priority")
    .option("-s, --state <state-id>", "New state ID")
    .option("-a, --assignees <ids...>", "New assignee IDs")
    .option("-l, --labels <ids...>", "New label IDs")
    .option("--parent <id>", "New parent ID")
    .option("--start-date <date>", "New start date")
    .option("--target-date <date>", "New due date")
    .option("--estimate <points>", "New estimate points")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, issueId: string, opts: {
        name?: string;
        description?: string;
        priority?: string;
        state?: string;
        assignees?: string[];
        labels?: string[];
        parent?: string;
        startDate?: string;
        targetDate?: string;
        estimate?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {};
        if (opts.name) body.name = opts.name;
        if (opts.description) body.description_html = opts.description;
        if (opts.priority) body.priority = opts.priority;
        if (opts.state) body.state = opts.state;
        if (opts.assignees) body.assignees = opts.assignees;
        if (opts.labels) body.labels = opts.labels;
        if (opts.parent) body.parent = opts.parent;
        if (opts.startDate) body.start_date = opts.startDate;
        if (opts.targetDate) body.target_date = opts.targetDate;
        if (opts.estimate) body.estimate_point = opts.estimate;

        const item = await ctx.client.patch<WorkItem>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/`,
          body
        );
        printSuccess(`Work item "${item.name}" updated.`);
        printOutput(item as unknown as Record<string, unknown>, ctx.outputFormat, DETAIL_COLUMNS);
      })
    );

  cmd
    .command("delete <project-id> <issue-id>")
    .description("Delete a work item")
    .action(
      withErrorHandler(async (projectId: string, issueId: string) => {
        const ctx = getContext();
        await ctx.client.delete(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/`
        );
        printSuccess("Work item deleted.");
      })
    );

  cmd
    .command("search <project-id>")
    .description("Search work items")
    .requiredOption("-q, --query <text>", "Search query")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, opts: {
        query: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const results = await ctx.client.get<Record<string, unknown>>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/search/?search=${encodeURIComponent(opts.query)}`
        );
        printOutput(
          Array.isArray(results) ? results : [results],
          ctx.outputFormat,
          COLUMNS
        );
      })
    );
}
