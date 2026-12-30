export const errorText = (e) => e.response?.data?.message || e.message;
export const when = (v) => (v ? new Date(v).toLocaleString("en-IN") : "-");
export const duration = (s = 0) => `${Math.floor((s || 0) / 60)}m ${(s || 0) % 60}s`;

// regular calls use user/rj, friend calls use caller/receiver
export const toRow = (c) => {
  const caller = c.caller || c.user || {};
  const receiver = c.receiver || c.rj || {};
  return {
    ...c,
    callMode: c.callMode || "friend",
    callerName: `${caller.name || "-"} (${caller.displayCode || caller.userId || caller.id || "-"})`,
    receiverName: `${receiver.name || "-"} (${receiver.displayCode || receiver.userId || receiver.id || "-"})`,
  };
};

export const columns = [
  ["callerName", "Caller"], ["receiverName", "Receiver / RJ"], ["callType", "Type"], ["callMode", "Mode"],
  ["status", "Status"], ["startedAt", "Started", when], ["durationSecs", "Duration", duration],
  ["coinsSpent", "Coins"], ["earningsAmount", "RJ Rings", (v) => (v == null ? "-" : Number(v))], ["endReason", "End Reason"],
].map(([key, label, format]) => ({ key, label, render: (row) => (format ? format(row[key]) : row[key] ?? "-") }));
