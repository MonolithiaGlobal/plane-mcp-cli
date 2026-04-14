import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { CustomProperty } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "display_name", header: "Name" },
  { key: "property_type", header: "Type" },
  { key: "is_required", header: "Required" },
  { key: "description", header: "Description" },
];

export function registerPropertyCommands(program: Command): void {
  const cmd = program
    .command("property")
    .description("Manage custom properties and work item types");

  cmd
    .command("list")
    .description("List custom properties")
    .option("--json", "Output as JSON")
    .option("--cursor <cursor>", "Pagination cursor")
    .option("--per-page <n>", "Results per page", "20")
    .action(
      withErrorHandler(async (opts: {
        json?: boolean;
        cursor?: string;
        perPage?: string;
      }) => {
        const ctx = getContext(opts);
        const res = await ctx.client.list<CustomProperty>(
          `/workspaces/${ctx.workspace}/properties/`,
          { cursor: opts.cursor, per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("create")
    .description("Create a custom property")
    .requiredOption("-n, --name <name>", "Display name")
    .requiredOption("-t, --type <type>", "Property type (text, number, select, multi_select, date, checkbox, url, email, file)")
    .option("-d, --description <text>", "Description")
    .option("--required", "Mark as required")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (opts: {
        name: string;
        type: string;
        description?: string;
        required?: boolean;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {
          display_name: opts.name,
          property_type: opts.type,
        };
        if (opts.description) body.description = opts.description;
        if (opts.required) body.is_required = true;

        const prop = await ctx.client.post<CustomProperty>(
          `/workspaces/${ctx.workspace}/properties/`,
          body
        );
        printSuccess(`Property "${prop.display_name}" created.`);
        printOutput(prop as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("view <property-id>")
    .description("View a custom property")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (propertyId: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const prop = await ctx.client.get<CustomProperty>(
          `/workspaces/${ctx.workspace}/properties/${propertyId}/`
        );
        printOutput(prop as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("update <property-id>")
    .description("Update a custom property")
    .option("-n, --name <name>", "New display name")
    .option("-d, --description <text>", "New description")
    .option("--required", "Mark as required")
    .option("--no-required", "Mark as not required")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (propertyId: string, opts: {
        name?: string;
        description?: string;
        required?: boolean;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {};
        if (opts.name) body.display_name = opts.name;
        if (opts.description) body.description = opts.description;
        if (opts.required !== undefined) body.is_required = opts.required;

        const prop = await ctx.client.patch<CustomProperty>(
          `/workspaces/${ctx.workspace}/properties/${propertyId}/`,
          body
        );
        printSuccess(`Property "${prop.display_name}" updated.`);
        printOutput(prop as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("delete <property-id>")
    .description("Delete a custom property")
    .action(
      withErrorHandler(async (propertyId: string) => {
        const ctx = getContext();
        await ctx.client.delete(`/workspaces/${ctx.workspace}/properties/${propertyId}/`);
        printSuccess("Property deleted.");
      })
    );

  // ── Work Item Types ────────────────────────────────────────────────

  const typeCmd = program
    .command("type")
    .description("Manage work item types");

  typeCmd
    .command("list")
    .description("List work item types")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const res = await ctx.client.list<Record<string, unknown>>(
          `/workspaces/${ctx.workspace}/issue-types/`
        );
        printOutput(res.results, ctx.outputFormat);
      })
    );

  typeCmd
    .command("view <type-id>")
    .description("View a work item type")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (typeId: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const type = await ctx.client.get<Record<string, unknown>>(
          `/workspaces/${ctx.workspace}/issue-types/${typeId}/`
        );
        printOutput(type, ctx.outputFormat);
      })
    );
}
