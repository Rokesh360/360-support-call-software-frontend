// Client-side replacement for the old Next.js HttpOnly session cookies.
// Tokens are kept in localStorage with an expiry matching the old cookie maxAge.

const SESSIONS = {
  admin: { key: "admin_session", maxAgeMs: 8 * 60 * 60 * 1000 },
  employee: { key: "employee_session", maxAgeMs: 12 * 60 * 60 * 1000 },
};

function storage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getToken(scope) {
  const config = SESSIONS[scope];
  const raw = config && storage()?.getItem(config.key);
  if (!raw) return null;

  try {
    const { token, expiresAt } = JSON.parse(raw);
    if (typeof token === "string" && token && Date.now() < expiresAt) return token;
  } catch {
    /* malformed entry */
  }

  clearToken(scope);
  return null;
}

export function setToken(scope, token) {
  const config = SESSIONS[scope];
  storage()?.setItem(
    config.key,
    JSON.stringify({ token, expiresAt: Date.now() + config.maxAgeMs }),
  );
}

export function clearToken(scope) {
  const config = SESSIONS[scope];
  if (config) storage()?.removeItem(config.key);
}

export function hasSession(scope) {
  return Boolean(getToken(scope));
}
