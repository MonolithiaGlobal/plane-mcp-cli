import { fetch } from "undici";

const API_PREFIX = "/api/v1";

/**
 * Normalize a user-provided domain into a full base URL.
 * Accepts: "plane.mycompany.com", "https://plane.mycompany.com",
 * "http://plane.mycompany.com", "plane.mycompany.com:8080", etc.
 * Returns: "https://plane.mycompany.com/api/v1" (or http:// if explicitly given)
 */
export function normalizeBaseUrl(input: string): string {
  let url = input.trim().replace(/\/+$/, "");

  // Strip trailing /api/v1 if user accidentally included it
  if (url.endsWith(API_PREFIX)) {
    url = url.slice(0, -API_PREFIX.length);
  }

  let hasExplicitProtocol = false;
  if (/^https?:\/\//i.test(url)) {
    hasExplicitProtocol = true;
  } else {
    url = `https://${url}`;
  }

  // Validate it parses as a URL
  try {
    const parsed = new URL(url);
    return `${parsed.origin}${API_PREFIX}`;
  } catch {
    if (!hasExplicitProtocol) {
      // Already tried https://, won't help to try again
    }
    throw new Error(`Invalid Plane instance URL: "${input}"`);
  }
}

/**
 * Probe a Plane instance to check connectivity.
 * Tries the URL as-is first. If it was auto-upgraded to https and fails,
 * falls back to http.
 */
export async function probeInstance(
  input: string
): Promise<{ baseUrl: string; ok: boolean }> {
  const hasExplicitProtocol = /^https?:\/\//i.test(input.trim());

  // Try the normalized URL first (https by default)
  const primaryUrl = normalizeBaseUrl(input);
  if (await isReachable(primaryUrl)) {
    return { baseUrl: primaryUrl, ok: true };
  }

  // If user didn't specify protocol, try http fallback
  if (!hasExplicitProtocol) {
    const httpUrl = primaryUrl.replace(/^https:/, "http:");
    if (await isReachable(httpUrl)) {
      return { baseUrl: httpUrl, ok: true };
    }
  }

  // Return the primary URL even if unreachable — let the caller decide
  return { baseUrl: primaryUrl, ok: false };
}

async function isReachable(baseUrl: string): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${baseUrl}/users/me/`, {
      method: "GET",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
    });
    clearTimeout(timeout);
    // 401 means the server is there, just needs auth — that's fine
    return res.status !== 404 && res.status < 500;
  } catch {
    return false;
  }
}
