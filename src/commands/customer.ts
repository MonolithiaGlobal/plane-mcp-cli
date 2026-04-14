import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { Customer } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "name", header: "Name" },
  { key: "email", header: "Email" },
  { key: "domain", header: "Domain" },
  { key: "created_at", header: "Created" },
];

export function registerCustomerCommands(program: Command): void {
  const cmd = program
    .command("customer")
    .description("Manage customers");

  cmd
    .command("list")
    .description("List customers")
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
        const res = await ctx.client.list<Customer>(
          `/workspaces/${ctx.workspace}/customers/`,
          { cursor: opts.cursor, per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("create")
    .description("Add a customer")
    .requiredOption("-n, --name <name>", "Customer name")
    .option("-e, --email <email>", "Email")
    .option("-d, --description <text>", "Description")
    .option("--domain <domain>", "Customer domain")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (opts: {
        name: string;
        email?: string;
        description?: string;
        domain?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = { name: opts.name };
        if (opts.email) body.email = opts.email;
        if (opts.description) body.description = opts.description;
        if (opts.domain) body.domain = opts.domain;

        const customer = await ctx.client.post<Customer>(
          `/workspaces/${ctx.workspace}/customers/`,
          body
        );
        printSuccess(`Customer "${customer.name}" created.`);
        printOutput(customer as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("view <customer-id>")
    .description("View customer details")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (customerId: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const customer = await ctx.client.get<Customer>(
          `/workspaces/${ctx.workspace}/customers/${customerId}/`
        );
        printOutput(customer as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("update <customer-id>")
    .description("Update a customer")
    .option("-n, --name <name>", "New name")
    .option("-e, --email <email>", "New email")
    .option("-d, --description <text>", "New description")
    .option("--domain <domain>", "New domain")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (customerId: string, opts: {
        name?: string;
        email?: string;
        description?: string;
        domain?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {};
        if (opts.name) body.name = opts.name;
        if (opts.email) body.email = opts.email;
        if (opts.description) body.description = opts.description;
        if (opts.domain) body.domain = opts.domain;

        const customer = await ctx.client.patch<Customer>(
          `/workspaces/${ctx.workspace}/customers/${customerId}/`,
          body
        );
        printSuccess(`Customer "${customer.name}" updated.`);
        printOutput(customer as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("delete <customer-id>")
    .description("Delete a customer")
    .action(
      withErrorHandler(async (customerId: string) => {
        const ctx = getContext();
        await ctx.client.delete(`/workspaces/${ctx.workspace}/customers/${customerId}/`);
        printSuccess("Customer deleted.");
      })
    );
}
