import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { Member, Invitation } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const ROLE_MAP: Record<number, string> = { 20: "Admin", 15: "Member", 10: "Viewer", 5: "Guest" };

const MEMBER_COLUMNS: ColumnDef[] = [
  { key: "member.id", header: "User ID" },
  { key: "member.display_name", header: "Name" },
  { key: "member.email", header: "Email" },
  { key: "role", header: "Role", formatter: (v) => ROLE_MAP[v as number] || String(v) },
  { key: "created_at", header: "Joined" },
];

const INVITE_COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "email", header: "Email" },
  { key: "role", header: "Role", formatter: (v) => ROLE_MAP[v as number] || String(v) },
  { key: "accepted", header: "Accepted" },
  { key: "created_at", header: "Sent" },
];

export function registerMemberCommands(program: Command): void {
  const cmd = program
    .command("member")
    .description("View workspace and project members");

  cmd
    .command("list")
    .description("List workspace members")
    .option("--project <id>", "List project members instead")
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
          ? `/workspaces/${ctx.workspace}/projects/${opts.project}/project-members/`
          : `/workspaces/${ctx.workspace}/members/`;
        const res = await ctx.client.list<Member>(path, {
          cursor: opts.cursor,
          per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page,
        });
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, MEMBER_COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("view <member-id>")
    .description("View a workspace member")
    .option("--project <id>", "View project member instead")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (memberId: string, opts: { project?: string; json?: boolean }) => {
        const ctx = getContext(opts);
        const path = opts.project
          ? `/workspaces/${ctx.workspace}/projects/${opts.project}/project-members/${memberId}/`
          : `/workspaces/${ctx.workspace}/members/${memberId}/`;
        const member = await ctx.client.get<Member>(path);
        printOutput(member as unknown as Record<string, unknown>, ctx.outputFormat, MEMBER_COLUMNS);
      })
    );

  // ── Invitations ────────────────────────────────────────────────────

  const invite = program
    .command("invitation")
    .description("Manage workspace invitations");

  invite
    .command("list")
    .description("List pending invitations")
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
        const res = await ctx.client.list<Invitation>(
          `/workspaces/${ctx.workspace}/invitations/`,
          { cursor: opts.cursor, per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, INVITE_COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  invite
    .command("create")
    .description("Invite a user to the workspace")
    .requiredOption("-e, --email <email>", "User email")
    .option("-r, --role <role>", "Role: 20 (Admin), 15 (Member), 10 (Viewer), 5 (Guest)", "15")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (opts: {
        email: string;
        role?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const invitation = await ctx.client.post<Invitation>(
          `/workspaces/${ctx.workspace}/invitations/`,
          {
            emails: [{ email: opts.email, role: parseInt(opts.role || "15", 10) }],
          }
        );
        printSuccess(`Invitation sent to ${opts.email}.`);
        printOutput(invitation as unknown as Record<string, unknown>, ctx.outputFormat, INVITE_COLUMNS);
      })
    );

  invite
    .command("view <invitation-id>")
    .description("View an invitation")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (invitationId: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const invitation = await ctx.client.get<Invitation>(
          `/workspaces/${ctx.workspace}/invitations/${invitationId}/`
        );
        printOutput(invitation as unknown as Record<string, unknown>, ctx.outputFormat, INVITE_COLUMNS);
      })
    );

  invite
    .command("update <invitation-id>")
    .description("Update an invitation role")
    .requiredOption("-r, --role <role>", "New role: 20 (Admin), 15 (Member), 10 (Viewer), 5 (Guest)")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (invitationId: string, opts: { role: string; json?: boolean }) => {
        const ctx = getContext(opts);
        const invitation = await ctx.client.patch<Invitation>(
          `/workspaces/${ctx.workspace}/invitations/${invitationId}/`,
          { role: parseInt(opts.role, 10) }
        );
        printSuccess("Invitation updated.");
        printOutput(invitation as unknown as Record<string, unknown>, ctx.outputFormat, INVITE_COLUMNS);
      })
    );

  invite
    .command("delete <invitation-id>")
    .description("Delete (revoke) an invitation")
    .action(
      withErrorHandler(async (invitationId: string) => {
        const ctx = getContext();
        await ctx.client.delete(`/workspaces/${ctx.workspace}/invitations/${invitationId}/`);
        printSuccess("Invitation revoked.");
      })
    );
}
