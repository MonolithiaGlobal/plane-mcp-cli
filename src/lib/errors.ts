import { PlaneApiError } from "./client.js";
import { printError } from "./output.js";

/**
 * Wrap a command action with consistent error handling.
 * Use this for every command to ensure errors are user-friendly.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function withErrorHandler<T extends (...args: any[]) => Promise<void>>(
  fn: T
): (...args: Parameters<T>) => Promise<void> {
  return async (...args: Parameters<T>) => {
    try {
      await fn(...args);
    } catch (err) {
      handleError(err);
      process.exit(1);
    }
  };
}

function handleError(err: unknown): void {
  if (err instanceof PlaneApiError) {
    handleApiError(err);
  } else if (err instanceof Error) {
    if (err.message.includes("No active Plane instance")) {
      printError(err.message);
      console.error(
        "\nGet started:\n  monoplane instance add    Register a Plane instance\n  monoplane auth login      Set your API key"
      );
    } else if (err.message.includes("fetch failed") || err.message.includes("ECONNREFUSED")) {
      printError(
        "Could not connect to the Plane instance. Check that the URL is correct and the server is running."
      );
    } else if (err.message.includes("ENOTFOUND")) {
      printError(
        "DNS lookup failed. Check the instance URL — the hostname could not be resolved."
      );
    } else if (err.message.includes("CERT_")) {
      printError(
        "SSL certificate error. If this is a self-hosted instance with a self-signed cert, check your Node.js TLS settings."
      );
    } else if (err.message.includes("ETIMEDOUT") || err.message.includes("TIMEOUT")) {
      printError("Request timed out. The Plane instance may be slow or unreachable.");
    } else {
      printError(err.message);
    }
  } else {
    printError("An unexpected error occurred.");
    console.error(err);
  }
}

function handleApiError(err: PlaneApiError): void {
  switch (err.status) {
    case 400:
      printError(`Bad request: ${err.message}`);
      if (err.body && typeof err.body === "object") {
        const fields = Object.entries(err.body).filter(
          ([k]) => k !== "detail" && k !== "error"
        );
        if (fields.length > 0) {
          console.error("\nField errors:");
          for (const [field, msg] of fields) {
            console.error(`  ${field}: ${Array.isArray(msg) ? msg.join(", ") : msg}`);
          }
        }
      }
      break;
    case 401:
      printError(
        "Authentication failed. Your API key may be invalid or expired."
      );
      console.error(
        "\nTo fix:\n  monoplane auth login    Update your API key"
      );
      break;
    case 403:
      printError(
        "Permission denied. You don't have access to this resource."
      );
      break;
    case 404:
      printError(
        "Resource not found. Check the IDs in your command — the project, issue, or other resource may not exist."
      );
      break;
    case 409:
      printError(`Conflict: ${err.message}`);
      break;
    case 422:
      printError(`Validation error: ${err.message}`);
      break;
    case 429:
      printError(
        "Rate limit exceeded. Wait a moment and try again (limit: 60 requests/minute)."
      );
      break;
    default:
      if (err.status >= 500) {
        printError(
          `Server error (${err.status}). The Plane instance returned an internal error. Try again later.`
        );
      } else {
        printError(`API error (${err.status}): ${err.message}`);
      }
  }
}
