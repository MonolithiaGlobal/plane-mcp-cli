import { Command } from "commander";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { Comment } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "comment_stripped", header: "Comment" },
  { key: "access", header: "Access" },
  { key: "actor.display_name", header: "Author" },
  { key: "created_at", header: "Created" },
];

export function registerCommentCommands(program: Command): void {
  const cmd = program
    .command("comment")
    .description("Manage work item comments");

  cmd
    .command("list <project-id> <issue-id>")
    .description("List comments on a work item")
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
        const res = await ctx.client.list<Comment>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/comments/`,
          { cursor: opts.cursor, per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("create <project-id> <issue-id>")
    .description("Add a comment to a work item")
    .requiredOption("-m, --message <text>", "Comment text")
    .option("--access <access>", "INTERNAL or EXTERNAL", "INTERNAL")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, issueId: string, opts: {
        message: string;
        access?: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const body: Record<string, unknown> = {
          comment_html: `<p>${escapeHtml(opts.message)}</p>`,
        };
        if (opts.access) body.access = opts.access;

        const comment = await ctx.client.post<Comment>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/comments/`,
          body
        );
        printSuccess("Comment added.");
        printOutput(comment as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("view <project-id> <issue-id> <comment-id>")
    .description("View a comment")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, issueId: string, commentId: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const comment = await ctx.client.get<Comment>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/comments/${commentId}/`
        );
        printOutput(comment as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("update <project-id> <issue-id> <comment-id>")
    .description("Update a comment")
    .requiredOption("-m, --message <text>", "New comment text")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, issueId: string, commentId: string, opts: {
        message: string;
        json?: boolean;
      }) => {
        const ctx = getContext(opts);
        const comment = await ctx.client.patch<Comment>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/comments/${commentId}/`,
          { comment_html: `<p>${escapeHtml(opts.message)}</p>` }
        );
        printSuccess("Comment updated.");
        printOutput(comment as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("delete <project-id> <issue-id> <comment-id>")
    .description("Delete a comment")
    .action(
      withErrorHandler(async (projectId: string, issueId: string, commentId: string) => {
        const ctx = getContext();
        await ctx.client.delete(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/comments/${commentId}/`
        );
        printSuccess("Comment deleted.");
      })
    );
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
