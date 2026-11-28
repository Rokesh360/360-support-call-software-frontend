export const DISPOSITIONS = {
  resolved: "Resolved",
  "follow-up": "Needs follow-up",
  escalated: "Escalated",
};

// view -> sidebar label, title, fixed query params, stat key for the count badge
export const VIEWS = {
  all:       { icon: "☎", label: "All calls",       title: "All calls",             params: {},                          stat: "total" },
  completed: { icon: "✓", label: "Total completed", title: "Completed calls",       params: { status: "completed" },     stat: "completed" },
  resolved:  { icon: "★", label: "Total resolved",  title: "Resolved calls",        params: { disposition: "resolved" }, stat: "resolved" },
  pending:   { icon: "◷", label: "Total pending",   title: "Pending calls",         params: { disposition: "pending" },  stat: "pending" },
  "by-date": { icon: "▦", label: "Pending by date", title: "Pending calls by date", params: { disposition: "pending" },  stat: null },
  failed:    { icon: "!", label: "Failed calls",    title: "Failed calls",          params: { status: "failed" },        stat: "failed" },
};

export const FILTERABLE_VIEWS = new Set(["all", "completed", "failed"]);