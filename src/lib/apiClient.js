import { API_BASE_URL, EmployeeAPI } from "@/lib/API";
import { clearToken, getToken } from "@/lib/session";

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

const UNAUTHENTICATED_MESSAGES = {
  admin: "Administrator authentication is required.",
  employee: "Employee authentication is required.",
};

// Employee endpoints use the employee token; everything else uses the admin token.
function scopeForPath(path) {
  return path === EmployeeAPI || path.startsWith(`${EmployeeAPI}/`) ? "employee" : "admin";
}

export function parseResponseBody(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Low-level fetch against the backend API with the session's Bearer token.
 * `auth` is "admin", "employee", false (no token), or undefined (derived from path).
 */
export async function apiFetch(path, { auth, headers = {}, ...init } = {}) {
  const scope = auth === undefined ? scopeForPath(path) : auth;
  const token = scope ? getToken(scope) : null;

  if (scope && !token) {
    throw new ApiError(UNAUTHENTICATED_MESSAGES[scope], 401, null);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      cache: "no-store",
      ...init,
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
  } catch {
    throw new ApiError("Unable to reach the backend API.", 502, null);
  }

  if (scope && (response.status === 401 || response.status === 403)) {
    clearToken(scope);
  }

  return response;
}

export async function requestApi(path, options = {}) {
  const { body, headers = {}, method = "GET", auth } = options;
  const response = await apiFetch(path, {
    auth,
    method,
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = response.status === 204 ? "" : await response.text();
  const payload = parseResponseBody(text);

  if (!response.ok) {
    throw new ApiError(
      typeof payload === "string"
        ? payload
        : payload?.message ?? payload?.error ?? response.statusText,
      response.status,
      payload,
    );
  }

  return payload;
}
