import { ApiError } from "@/lib/apiClient";

export function getCallPage(payload) {
  if (!Array.isArray(payload?.data)) {
    throw new ApiError("The employee calls API returned an unexpected response.", 502, payload);
  }
  return {
    calls: payload.data,
    total: payload.total ?? payload.data.length,
    page: payload.current_page ?? 1,
    lastPage: payload.last_page ?? 1,
  };
}

export function getEmployee(payload) {
  const user = payload?.user ?? payload?.employee ?? payload?.data ?? payload;
  if (!user || typeof user !== "object" || Array.isArray(user)) {
    throw new ApiError("The employee profile API returned an unexpected response.", 502, payload);
  }
  return user;
}

export function formatDuration(seconds) {
  if (seconds == null) return "—";
  const s = Math.max(0, Number(seconds));
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(date);
}

export const formatDay = (ymd) =>
  new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${ymd}T00:00:00Z`));