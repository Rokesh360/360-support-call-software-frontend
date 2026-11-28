export const queryKeys = {
  adminUser: ["admin", "me"],
  employees: ["employees"],
  calls: ["calls", "all"],
  callStats: ["calls", "stats"],
  failedCalls: ["calls", "failed"],
  call: (id) => ["calls", "detail", id],
  callDiversion: ["call-diversion"],
  products: ["products"],
};
