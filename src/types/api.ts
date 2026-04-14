/** Cursor-based pagination envelope returned by Plane list endpoints */
export interface PaginatedResponse<T> {
  grouped_by: string | null;
  sub_grouped_by: string | null;
  total_count: number;
  next_cursor: string;
  prev_cursor: string;
  next_page_results: boolean;
  prev_page_results: boolean;
  count: number;
  total_pages: number;
  total_results: number;
  extra_stats: unknown;
  results: T[];
}

/** Common query params for list endpoints */
export interface ListParams {
  cursor?: string;
  per_page?: number;
  order_by?: string;
  fields?: string;
  expand?: string;
  [key: string]: string | number | boolean | undefined;
}

/** Error shape returned by Plane API */
export interface ApiError {
  detail?: string;
  error?: string;
  [key: string]: unknown;
}
