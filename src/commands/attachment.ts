import { Command } from "commander";
import { fetch } from "undici";
import * as fs from "node:fs";
import * as path from "node:path";
import { getContext } from "../lib/context.js";
import { printOutput, printSuccess, printError, printPaginationInfo } from "../lib/output.js";
import { withErrorHandler } from "../lib/errors.js";
import type { Attachment } from "../types/resources.js";
import type { ColumnDef } from "../lib/output.js";

const COLUMNS: ColumnDef[] = [
  { key: "id", header: "ID" },
  { key: "asset", header: "URL" },
  { key: "attributes", header: "Details" },
  { key: "created_at", header: "Uploaded" },
];

export function registerAttachmentCommands(program: Command): void {
  const cmd = program
    .command("attachment")
    .description("Manage work item attachments");

  cmd
    .command("list <project-id> <issue-id>")
    .description("List attachments on a work item")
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
        const res = await ctx.client.list<Attachment>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/attachments/`,
          { cursor: opts.cursor, per_page: opts.perPage ? parseInt(opts.perPage, 10) : ctx.config.defaults.per_page }
        );
        printOutput(res.results as unknown as Record<string, unknown>[], ctx.outputFormat, COLUMNS);
        printPaginationInfo(res.total_results, res.count, res.next_cursor);
      })
    );

  cmd
    .command("upload <project-id> <issue-id> <file-path>")
    .description("Upload an attachment to a work item")
    .option("--json", "Output as JSON")
    .action(
      withErrorHandler(async (projectId: string, issueId: string, filePath: string, opts: { json?: boolean }) => {
        const ctx = getContext(opts);
        const absPath = path.resolve(filePath);

        if (!fs.existsSync(absPath)) {
          printError(`File not found: ${absPath}`);
          process.exit(1);
        }

        const stat = fs.statSync(absPath);
        const fileName = path.basename(absPath);

        // Step 1: Get upload URL
        const upload = await ctx.client.post<{
          upload_data: { url: string; fields: Record<string, string> };
          asset_id: string;
        }>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/attachments/`,
          {
            filename: fileName,
            content_type: getMimeType(fileName),
            size: stat.size,
          }
        );

        // Step 2: Upload to the presigned URL
        const formData = new FormData();
        for (const [key, value] of Object.entries(upload.upload_data.fields)) {
          formData.append(key, value);
        }
        const fileBuffer = fs.readFileSync(absPath);
        formData.append("file", new Blob([fileBuffer]), fileName);

        const uploadRes = await fetch(upload.upload_data.url, {
          method: "POST",
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          body: formData as any,
        });

        if (!uploadRes.ok) {
          printError(`Upload failed with status ${uploadRes.status}. Try again.`);
          process.exit(1);
        }

        // Step 3: Complete the upload
        const attachment = await ctx.client.post<Attachment>(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/attachments/${upload.asset_id}/complete/`,
        );

        printSuccess(`File "${fileName}" uploaded.`);
        printOutput(attachment as unknown as Record<string, unknown>, ctx.outputFormat, COLUMNS);
      })
    );

  cmd
    .command("delete <project-id> <issue-id> <attachment-id>")
    .description("Delete an attachment")
    .action(
      withErrorHandler(async (projectId: string, issueId: string, attachmentId: string) => {
        const ctx = getContext();
        await ctx.client.delete(
          `/workspaces/${ctx.workspace}/projects/${projectId}/work-items/${issueId}/attachments/${attachmentId}/`
        );
        printSuccess("Attachment deleted.");
      })
    );
}

function getMimeType(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  const mimeMap: Record<string, string> = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".xls": "application/vnd.ms-excel",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".zip": "application/zip",
    ".txt": "text/plain",
    ".csv": "text/csv",
    ".json": "application/json",
    ".md": "text/markdown",
  };
  return mimeMap[ext] || "application/octet-stream";
}
