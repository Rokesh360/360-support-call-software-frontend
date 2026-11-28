// Login/logout flows that used to live in the Next.js /api/auth and
// /api/employee route handlers.
import {
  EmployeeLoginAPI,
  EmployeeLogoutAPI,
  LoginAPI,
  LogoutAPI,
} from "@/lib/API";
import { ApiError, requestApi } from "@/lib/apiClient";
import { clearToken, getToken, setToken } from "@/lib/session";

function findIn(payload, pick) {
  for (const source of [payload, payload?.data, payload?.data?.data]) {
    const value = pick(source);
    if (value) return value;
  }
  return null;
}

function extractToken(payload) {
  return findIn(payload, (source) => {
    const token = source?.token ?? source?.access_token ?? source?.plainTextToken;
    return typeof token === "string" && token.trim() ? token : null;
  });
}

function extractUser(payload) {
  return findIn(payload, (source) => {
    const user = source?.user ?? source?.admin;
    return user && typeof user === "object" ? user : null;
  });
}

export async function loginAdmin(credentials) {
  const payload = await requestApi(LoginAPI, { method: "POST", body: credentials, auth: false });
  const token = extractToken(payload);
  if (!token) {
    throw new ApiError("The login response did not include a token or access_token.", 502, payload);
  }
  setToken("admin", token);
  return { user: extractUser(payload) };
}

export async function loginEmployee(credentials) {
  const payload = await requestApi(EmployeeLoginAPI, {
    method: "POST",
    body: credentials,
    auth: false,
  });
  if (typeof payload?.token !== "string" || !payload.token.trim()) {
    throw new ApiError("The employee login response did not include a token.", 502, payload);
  }
  setToken("employee", payload.token);
  return { user: payload.user ?? null, expires_at: payload.expires_at ?? null };
}

async function logout(scope, path) {
  const token = getToken(scope);
  if (!token) {
    clearToken(scope);
    return { loggedOut: true };
  }
  try {
    await requestApi(path, { method: "POST" });
  } finally {
    // The local session always ends, even if the backend call fails.
    clearToken(scope);
  }
  return { loggedOut: true };
}

export const logoutAdmin = () => logout("admin", LogoutAPI);
export const logoutEmployee = () => logout("employee", EmployeeLogoutAPI);
