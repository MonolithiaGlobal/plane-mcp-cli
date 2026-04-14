import Table from "cli-table3";
import chalk from "chalk";

export type OutputFormat = "table" | "json";

export interface ColumnDef {
  key: string;
  header: string;
  width?: number;
  formatter?: (value: unknown, row: Record<string, unknown>) => string;
}

/** Print data in the configured format */
export function printOutput(
  data: Record<string, unknown> | Record<string, unknown>[],
  format: OutputFormat,
  columns?: ColumnDef[]
): void {
  if (format === "json") {
    printJson(data);
  } else {
    if (Array.isArray(data)) {
      printTable(data, columns || autoColumns(data));
    } else {
      printDetail(data, columns);
    }
  }
}

/** Print raw JSON to stdout */
function printJson(data: unknown): void {
  console.log(JSON.stringify(data, null, 2));
}

/** Print a list as a table */
function printTable(
  rows: Record<string, unknown>[],
  columns: ColumnDef[]
): void {
  if (rows.length === 0) {
    console.log(chalk.dim("No results found."));
    return;
  }

  const table = new Table({
    head: columns.map((c) => chalk.bold(c.header)),
    style: { head: [], border: [] },
    ...(columns.some((c) => c.width)
      ? { colWidths: columns.map((c) => c.width ?? null) }
      : {}),
  });

  for (const row of rows) {
    table.push(
      columns.map((col) => {
        const val = getNestedValue(row, col.key);
        if (col.formatter) return col.formatter(val, row);
        return formatValue(val);
      })
    );
  }

  console.log(table.toString());
}

/** Print a single item as key-value pairs */
function printDetail(
  item: Record<string, unknown>,
  columns?: ColumnDef[]
): void {
  const keys = columns
    ? columns.map((c) => ({ key: c.key, header: c.header, formatter: c.formatter }))
    : Object.keys(item).map((k) => ({ key: k, header: k, formatter: undefined }));

  const maxLen = Math.max(...keys.map((k) => k.header.length));

  for (const { key, header, formatter } of keys) {
    const val = getNestedValue(item, key);
    const display = formatter ? formatter(val, item) : formatValue(val);
    console.log(`${chalk.bold(header.padEnd(maxLen + 2))}${display}`);
  }
}

/** Auto-detect columns from first row */
function autoColumns(rows: Record<string, unknown>[]): ColumnDef[] {
  if (rows.length === 0) return [];
  const first = rows[0];
  // Show commonly useful fields first, then others
  const priority = ["id", "name", "identifier", "title", "status", "state", "priority", "created_at"];
  const keys = Object.keys(first);
  const sorted = [
    ...priority.filter((k) => keys.includes(k)),
    ...keys.filter((k) => !priority.includes(k)),
  ];
  // Limit to 6 columns in auto mode to keep table readable
  return sorted.slice(0, 6).map((key) => ({
    key,
    header: key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
  }));
}

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

function formatValue(val: unknown): string {
  if (val === null || val === undefined) return chalk.dim("-");
  if (typeof val === "boolean") return val ? chalk.green("yes") : chalk.dim("no");
  if (Array.isArray(val)) return val.length === 0 ? chalk.dim("[]") : val.join(", ");
  if (typeof val === "object") return JSON.stringify(val);
  return String(val);
}

// ── Pagination info ──────────────────────────────────────────────────────

export function printPaginationInfo(
  totalResults: number,
  count: number,
  nextCursor: string | null
): void {
  if (totalResults > count) {
    console.log(
      chalk.dim(
        `\nShowing ${count} of ${totalResults} results.` +
          (nextCursor ? ` Use --cursor "${nextCursor}" for next page.` : "")
      )
    );
  }
}

// ── Success/error messages ───────────────────────────────────────────────

export function printSuccess(message: string): void {
  console.log(chalk.green(`✓ ${message}`));
}

export function printError(message: string): void {
  console.error(chalk.red(`Error: ${message}`));
}

export function printWarning(message: string): void {
  console.error(chalk.yellow(`Warning: ${message}`));
}
