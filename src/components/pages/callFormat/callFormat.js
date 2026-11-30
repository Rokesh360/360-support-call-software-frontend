export const OUTCOMES = { resolved: "Resolved", "follow-up": "Needs follow-up", escalated: "Escalated" };

export const OUTCOME_TONE = {
  "Call was successful": "ok",
  "Call in progress": "ok",
  "Call is connecting": "ok",
  "Client hung-up during call": "bad",
  "Client hung-up before connecting to agent": "warn",
  "Number was busy": "warn",
  "Call was canceled": "warn",
};

export function fmtSeconds(value) {
  if (value == null) return "–";
  const s = Math.max(0, Number(value));
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

const timeFmt = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "medium",
  timeZone: "Asia/Kolkata",
});

export const fmtTime = (iso) => (iso ? timeFmt.format(new Date(iso)) : "–");