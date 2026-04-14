import { fetch } from "undici";
import type { PaginatedResponse, ListParams, ApiError } from "../types/api.js";

export class PlaneClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.apiKey = apiKey;
  }

  // ── Core request method ──────────────────────────────────────────────

  async request<T>(
    method: string,
    path: string,
    body?: Record<string, unknown>
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {
      "X-API-Key": this.apiKey,
      "Content-Type": "application/json",
    };

    const res = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    // Handle rate limiting
    const remaining = res.headers.get("X-RateLimit-Remaining");
    if (remaining !== null && parseInt(remaining, 10) <= 5) {
      const reset = res.headers.get("X-RateLimit-Reset");
      if (reset) {
        const waitMs = parseInt(reset, 10) * 1000 - Date.now();
        if (waitMs > 0 && waitMs < 60_000) {
          await new Promise((r) => setTimeout(r, waitMs));
        }
      }
    }

    if (res.status === 429) {
      const reset = res.headers.get("X-RateLimit-Reset");
      const waitMs = reset ? parseInt(reset, 10) * 1000 - Date.now() : 5000;
      await new Promise((r) => setTimeout(r, Math.max(waitMs, 1000)));
      return this.request<T>(method, path, body);
    }

    if (res.status === 204) {
      return undefined as T;
    }

    const data = await res.json();

    if (!res.ok) {
      const err = data as ApiError;
      const message =
        err.detail || err.error || `API error ${res.status}: ${res.statusText}`;
      throw new PlaneApiError(message, res.status, err);
    }

    return data as T;
  }

  // ── Convenience methods ──────────────────────────────────────────────

  get<T>(path: string): Promise<T> {
    return this.request<T>("GET", path);
  }

  post<T>(path: string, body?: Record<string, unknown>): Promise<T> {
    return this.request<T>("POST", path, body);
  }

  patch<T>(path: string, body: Record<string, unknown>): Promise<T> {
    return this.request<T>("PATCH", path, body);
  }

  put<T>(path: string, body: Record<string, unknown>): Promise<T> {
    return this.request<T>("PUT", path, body);
  }

  delete<T>(path: string): Promise<T> {
    return this.request<T>("DELETE", path);
  }

  // ── Paginated list ───────────────────────────────────────────────────

  async list<T>(
    path: string,
    params?: ListParams
  ): Promise<PaginatedResponse<T>> {
    const qs = buildQueryString(params);
    const fullPath = qs ? `${path}?${qs}` : path;
    return this.get<PaginatedResponse<T>>(fullPath);
  }

  /** Iterate through all pages of a list endpoint */
  async *listAll<T>(
    path: string,
    params?: Omit<ListParams, "cursor">
  ): AsyncGenerator<T[], void, undefined> {
    let cursor: string | undefined;
    let hasMore = true;

    while (hasMore) {
      const page = await this.list<T>(path, { ...params, cursor });
      yield page.results;
      hasMore = page.next_page_results;
      cursor = hasMore ? page.next_cursor : undefined;
    }
  }
}

// ── Error class ──────────────────────────────────────────────────────────

export class PlaneApiError extends Error {
  status: number;
  body: ApiError;

  constructor(message: string, status: number, body: ApiError) {
    super(message);
    this.name = "PlaneApiError";
    this.status = status;
    this.body = body;
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────

function buildQueryString(
  params?: Record<string, string | number | boolean | undefined>
): string {
  if (!params) return "";
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== ""
  );
  if (entries.length === 0) return "";
  return entries
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");
}
