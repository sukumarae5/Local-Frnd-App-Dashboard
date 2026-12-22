import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Filter,
  Radio,
  RefreshCw,
  Search,
  Webhook,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from "recharts";

import PaymentLogModelbox from "./PaymentLogModelbox";

const summaryCards = [
  {
    label: "Total Payment Logs",
    value: "1.2M",
    note: "+4%",
    noteClass: "text-emerald-500",
    progress: true,
  },
  {
    label: "Successful",
    value: "980K",
    note: "81.6% Conversion",
    noteClass: "text-emerald-500",
    accentClass: "border-l-[3px] border-l-emerald-500",
  },
  {
    label: "Failed",
    value: "12K",
    note: "1.0% Failure Rate",
    noteClass: "text-red-500",
    accentClass: "border-l-[3px] border-l-red-500",
  },
  {
    label: "API Requests",
    value: "2.4M",
    note: "Avg. 80 req/sec",
    noteClass: "text-slate-500",
  },
  {
    label: "Webhook Events",
    value: "450K",
    note: "99.9% Delivered",
    noteClass: "text-slate-500",
  },
  {
    label: "Retry Attempts",
    value: "8.2K",
    note: "12% Recovery",
    noteClass: "text-slate-500",
  },
  {
    label: "Refund Events",
    value: "2.1K",
    note: "₹4.2L Total",
    noteClass: "text-slate-500",
  },
  {
    label: "Avg API Latency",
    value: "240ms",
    note: "↓12ms vs Yday",
    noteClass: "text-emerald-500",
  },
  {
    label: "Gateway Error Rate",
    value: "0.8%",
    note: "Check PhonePe logs",
    noteClass: "text-orange-500",
    accentClass: "border-l-[3px] border-l-orange-400",
  },
];

const initialLogs = [
  {
    timestamp: "10:15:21",
    logId: "LOG-99281",
    paymentId: "PAY-100001",
    user: "Rahul Sharma",
    gateway: "Razorpay",
    eventType: "Payment Successful",
    level: "Info",
    traceId: "tr_71821ad4",
    requestId: "req_991",
    endpoint: "/v1/payments/capture",
    timeline: ["initiated", "authorized"],
    payload: {
      payment_id: "PAY-100001",
      gateway: "Razorpay",
      amount: 1240,
      currency: "INR",
      status: "captured",
    },
  },
  {
    timestamp: "10:17:43",
    logId: "LOG-99282",
    paymentId: "PAY-100002",
    user: "Priya Verma",
    gateway: "PhonePe",
    eventType: "Payment Failed",
    level: "Error",
    traceId: "tr_88219af2",
    requestId: "req_992",
    endpoint: "/v1/payments/capture",
    timeline: ["initiated", "authorized", "timeout", "retry"],
    payload: {
      payment_id: "PAY-100002",
      gateway: "PhonePe",
      error: {
        code: "api_timeout",
        message: "PhonePe capture request timed out",
      },
      retry: true,
      status: "scheduled",
    },
  },
  {
    timestamp: "10:19:55",
    logId: "LOG-99283",
    paymentId: "PAY-100003",
    user: "Arjun Patel",
    gateway: "Cashfree",
    eventType: "Webhook Received",
    level: "Info",
    traceId: "tr_21985bc7",
    requestId: "req_993",
    endpoint: "/v1/webhooks/cashfree",
    timeline: ["initiated", "authorized"],
    payload: {
      payment_id: "PAY-100003",
      gateway: "Cashfree",
      webhook_event: "PAYMENT_SUCCESS",
      signature_verified: true,
    },
  },
  {
    timestamp: "10:21:08",
    logId: "LOG-99284",
    paymentId: "PAY-100004",
    user: "Sneha Rao",
    gateway: "Razorpay",
    eventType: "Refund Initiated",
    level: "Warning",
    traceId: "tr_54129ff3",
    requestId: "req_994",
    endpoint: "/v1/refunds/create",
    timeline: ["initiated", "authorized"],
    payload: {
      payment_id: "PAY-100004",
      gateway: "Razorpay",
      refund_amount: 799,
      status: "processing",
    },
  },
  {
    timestamp: "10:24:36",
    logId: "LOG-99285",
    paymentId: "PAY-100005",
    user: "Karan Singh",
    gateway: "PhonePe",
    eventType: "Retry Attempted",
    level: "Warning",
    traceId: "tr_73028ce6",
    requestId: "req_995",
    endpoint: "/v1/payments/retry",
    timeline: ["initiated", "timeout", "retry"],
    payload: {
      payment_id: "PAY-100005",
      gateway: "PhonePe",
      retry_attempt: 2,
      status: "processing",
    },
  },
  {
    timestamp: "10:28:02",
    logId: "LOG-99286",
    paymentId: "PAY-100006",
    user: "Meera Nair",
    gateway: "Cashfree",
    eventType: "Payment Successful",
    level: "Info",
    traceId: "tr_99142aa8",
    requestId: "req_996",
    endpoint: "/v1/payments/capture",
    timeline: ["initiated", "authorized"],
    payload: {
      payment_id: "PAY-100006",
      gateway: "Cashfree",
      amount: 2250,
      currency: "INR",
      status: "captured",
    },
  },
];

const gatewayHealth = [
  { name: "Razorpay", status: "Healthy", tone: "emerald" },
  { name: "PhonePe", status: "Warning", tone: "orange" },
  { name: "Cashfree", status: "Healthy", tone: "emerald" },
];

const latencyData = [
  { value: 210 },
  { value: 180 },
  { value: 225 },
  { value: 270 },
  { value: 295 },
  { value: 260 },
  { value: 190 },
  { value: 115 },
  { value: 80 },
  { value: 310 },
];

const liveFeed = [
  {
    title: "Razorpay Success",
    detail: "PAY-100009 | 10:24:01",
    icon: CheckCircle2,
    iconClass: "text-emerald-500",
    bgClass: "bg-emerald-50",
  },
  {
    title: "PhonePe Failure",
    detail: "PAY-200101 | 10:23:44",
    icon: XCircle,
    iconClass: "text-red-500",
    bgClass: "bg-red-50",
  },
  {
    title: "Webhook Received",
    detail: "ID_988219 | 10:23:12",
    icon: Webhook,
    iconClass: "text-indigo-500",
    bgClass: "bg-indigo-50",
  },
];

const gatewayStyle = {
  Razorpay: "bg-indigo-100 text-indigo-700",
  PhonePe: "bg-sky-100 text-sky-700",
  Cashfree: "bg-slate-200 text-slate-700",
};

const levelStyle = {
  Info: "bg-emerald-50 text-emerald-600",
  Warning: "bg-amber-50 text-amber-600",
  Error: "bg-red-50 text-red-600",
};

const inputClass =
  "h-10 w-full rounded-lg border border-transparent bg-[#EDF1FF] px-3 text-xs text-slate-600 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-100";

const SummaryCard = ({
  label,
  value,
  note,
  noteClass,
  accentClass = "",
  progress = false,
}) => (
  <article
    className={`relative min-h-[116px] overflow-hidden rounded-xl border border-slate-100 bg-white p-4 shadow-[0_5px_20px_rgba(15,23,42,0.05)] ${accentClass}`}
  >
    <p className="max-w-[120px] text-[11px] font-medium leading-4 text-slate-500">
      {label}
    </p>

    <div className="mt-2 flex items-end justify-between gap-2">
      <p className="text-sm font-semibold text-slate-700">{value}</p>
      {progress && (
        <p className={`text-xs font-semibold ${noteClass}`}>{note}</p>
      )}
    </div>

    {!progress && (
      <p className={`mt-1 max-w-[130px] text-[11px] leading-4 ${noteClass}`}>
        {note}
      </p>
    )}

    {progress && (
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-indigo-50">
        <div className="h-full w-[81%] rounded-full bg-indigo-600" />
      </div>
    )}
  </article>
);

const LiveTransactionsCard = () => (
  <article className="relative min-h-[116px] overflow-hidden rounded-xl bg-[#5B5BEF] p-4 text-white shadow-[0_8px_24px_rgba(79,70,229,0.26)]">
    <p className="text-[11px] font-medium text-indigo-100">
      Live Transactions
    </p>
    <p className="mt-2 text-lg font-bold">142</p>
    <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold">
      <CircleDot size={11} />
      Active Now
    </p>

    <Activity
      size={72}
      strokeWidth={2.4}
      className="absolute -bottom-4 -right-3 rotate-[-8deg] text-white/10"
    />
  </article>
);

const SelectField = ({ value, onChange, children }) => (
  <div className="relative">
    <select
      value={value}
      onChange={onChange}
      className={`${inputClass} appearance-none pr-9`}
    >
      {children}
    </select>

    <ChevronDown
      size={14}
      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
    />
  </div>
);

const GatewayHealthCard = () => (
  <section className="rounded-xl border border-slate-100 bg-white p-4 shadow-[0_5px_20px_rgba(15,23,42,0.05)]">
    <h2 className="text-xs font-medium text-slate-600">Gateway Health</h2>

    <div className="mt-3 space-y-2">
      {gatewayHealth.map((gateway) => {
        const healthy = gateway.tone === "emerald";

        return (
          <div
            key={gateway.name}
            className={`flex items-center justify-between rounded-md border-l-2 px-2.5 py-2 ${
              healthy
                ? "border-l-emerald-400 bg-[#EEF8F3]"
                : "border-l-orange-400 bg-[#FFF5ED]"
            }`}
          >
            <span className="text-[11px] font-medium text-slate-700">
              {gateway.name}
            </span>

            <span
              className={`flex items-center gap-1 text-[7px] font-bold uppercase ${
                healthy ? "text-emerald-600" : "text-orange-500"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  healthy ? "bg-emerald-500" : "bg-orange-500"
                }`}
              />
              {gateway.status}
            </span>
          </div>
        );
      })}
    </div>
  </section>
);

const LatencyCard = () => (
  <section className="rounded-xl border border-slate-100 bg-white p-4 shadow-[0_5px_20px_rgba(15,23,42,0.05)]">
    <h2 className="text-xs font-medium text-slate-600">API Latency Trend</h2>

    <div className="relative mt-3 h-32 overflow-hidden rounded-lg bg-[#EDF1FF]">
      <span className="absolute left-2 top-2 z-10 text-[7px] text-slate-500">
        400ms
      </span>
      <span className="absolute left-2 top-1/2 z-10 -translate-y-1/2 text-[7px] text-slate-500">
        200ms
      </span>
      <span className="absolute bottom-2 left-2 z-10 text-[7px] text-slate-500">
        0ms
      </span>

      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={latencyData}
          margin={{ top: 14, right: 0, bottom: 8, left: 0 }}
        >
          <defs>
            <linearGradient
              id="latencyGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#4F46E5" stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <YAxis domain={[0, 400]} hide />
          <Tooltip
            contentStyle={{
              borderRadius: 8,
              border: "1px solid #E2E8F0",
              fontSize: 10,
            }}
            formatter={(value) => [`${value}ms`, "Latency"]}
            labelFormatter={() => ""}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#4F46E5"
            strokeWidth={2}
            fill="url(#latencyGradient)"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>

    <p className="mt-2 text-center text-[10px] text-slate-500">
      Last 60 Minutes
    </p>
  </section>
);

const LiveFeedCard = () => (
  <section className="rounded-xl border border-slate-100 bg-white p-4 shadow-[0_5px_20px_rgba(15,23,42,0.05)]">
    <div className="flex items-center justify-between">
      <h2 className="text-xs font-medium text-slate-600">Live Feed</h2>
      <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
    </div>

    <div className="mt-4 space-y-3">
      {liveFeed.map((item) => {
        const Icon = item.icon;

        return (
          <div key={item.title} className="flex items-start gap-2">
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${item.bgClass}`}
            >
              <Icon size={11} className={item.iconClass} />
            </span>

            <div className="min-w-0">
              <p className="truncate text-[9px] font-semibold text-slate-700">
                {item.title}
              </p>
              <p className="truncate text-[7px] text-slate-400">
                {item.detail}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  </section>
);

const PaymentLogs = () => {
  const [logs, setLogs] = useState(initialLogs);
  const [selectedLog, setSelectedLog] = useState(null);
  const [liveMonitoring, setLiveMonitoring] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [page, setPage] = useState(1);
  const [actionMessage, setActionMessage] = useState("");

  const [filters, setFilters] = useState({
    query: "",
    eventType: "All Events",
    logLevel: "All Levels",
    gateway: "All Gateways",
  });

  const filteredLogs = useMemo(() => {
    const query = filters.query.trim().toLowerCase();

    return logs.filter((log) => {
      const matchesQuery =
        !query ||
        log.logId.toLowerCase().includes(query) ||
        log.paymentId.toLowerCase().includes(query) ||
        log.user.toLowerCase().includes(query);

      const matchesEvent =
        filters.eventType === "All Events" ||
        log.eventType === filters.eventType;

      const matchesLevel =
        filters.logLevel === "All Levels" ||
        log.level === filters.logLevel;

      const matchesGateway =
        filters.gateway === "All Gateways" ||
        log.gateway === filters.gateway;

      return (
        matchesQuery &&
        matchesEvent &&
        matchesLevel &&
        matchesGateway
      );
    });
  }, [logs, filters]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const handleRetry = (log) => {
    setLogs((current) =>
      current.map((item) =>
        item.logId === log.logId
          ? {
              ...item,
              eventType: "Retry Attempted",
              level: "Warning",
              timeline: ["initiated", "authorized", "timeout", "retry"],
              payload: {
                ...item.payload,
                retry: true,
                status: "scheduled",
              },
            }
          : item
      )
    );

    setActionMessage(`${log.logId} retry has been scheduled.`);
    setSelectedLog(null);
  };

  const handleReportIssue = (log) => {
    setLogs((current) =>
      current.map((item) =>
        item.logId === log.logId
          ? {
              ...item,
              eventType: "Issue Reported",
              level: "Warning",
              payload: {
                ...item.payload,
                issue_reported: true,
              },
            }
          : item
      )
    );

    setActionMessage(`${log.logId} issue has been reported.`);
    setSelectedLog(null);
  };

  return (
    <>
      <main className="min-h-screen w-full overflow-x-hidden bg-[#F7F8FC] p-3 font-sans text-slate-800 sm:p-5 lg:p-6">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="relative w-full max-w-[330px]">
              <Search
                size={15}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={filters.query}
                onChange={(event) =>
                  updateFilter("query", event.target.value)
                }
                placeholder="Search Logs..."
                className="h-10 w-full rounded-full border border-indigo-100 bg-[#EAF0FF] pl-11 pr-4 text-xs text-slate-600 outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <button
              type="button"
              className="hidden h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 sm:flex"
            >
              <RefreshCw size={14} />
              Live Refresh
            </button>
          </div>

          <p className="text-[11px] text-slate-500">
            Dashboard <span className="mx-1">›</span>
            Payments <span className="mx-1">›</span>
            <span className="font-semibold text-indigo-600">
              Payment Logs
            </span>
          </p>

          <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-sm font-semibold text-slate-800">
                Payment Logs
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Monitor transaction logs, API requests, gateway responses, and
                webhook events in real-time.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-lg bg-white px-3 py-2 shadow-sm">
              <span className="text-xs font-medium text-slate-600">
                Live Monitoring
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={liveMonitoring}
                onClick={() => setLiveMonitoring((active) => !active)}
                className={`relative h-6 w-11 rounded-full transition ${
                  liveMonitoring ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                    liveMonitoring ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>

          {actionMessage && (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs font-medium text-indigo-700">
              <span>{actionMessage}</span>
              <button
                type="button"
                onClick={() => setActionMessage("")}
                className="text-indigo-500 hover:text-indigo-700"
              >
                Close
              </button>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {summaryCards.slice(0, 5).map((card) => (
              <SummaryCard key={card.label} {...card} />
            ))}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {summaryCards.slice(5).map((card) => (
              <SummaryCard key={card.label} {...card} />
            ))}
            <LiveTransactionsCard />
          </div>

          <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_230px] xl:grid-cols-[minmax(0,1fr)_245px]">
            <section className="min-w-0 overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0_5px_20px_rgba(15,23,42,0.05)]">
              <button
                type="button"
                onClick={() => setFiltersOpen((open) => !open)}
                className="flex w-full items-center justify-between px-4 py-3"
              >
                <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <Filter size={14} className="text-indigo-600" />
                  Advanced Filters
                </span>

                <ChevronDown
                  size={16}
                  className={`text-slate-500 transition-transform ${
                    filtersOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {filtersOpen && (
                <div className="grid gap-3 border-t border-slate-100 px-4 pb-4 pt-3 sm:grid-cols-2 xl:grid-cols-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-medium text-slate-500">
                      Search Field
                    </span>

                    <div className="relative">
                      <Search
                        size={13}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        value={filters.query}
                        onChange={(event) =>
                          updateFilter("query", event.target.value)
                        }
                        placeholder="Log ID, Payment ID"
                        className={`${inputClass} pl-8`}
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-medium text-slate-500">
                      Event Type
                    </span>
                    <SelectField
                      value={filters.eventType}
                      onChange={(event) =>
                        updateFilter("eventType", event.target.value)
                      }
                    >
                      <option>All Events</option>
                      <option>Payment Successful</option>
                      <option>Payment Failed</option>
                      <option>Webhook Received</option>
                      <option>Refund Initiated</option>
                      <option>Retry Attempted</option>
                      <option>Issue Reported</option>
                    </SelectField>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-medium text-slate-500">
                      Log Level
                    </span>
                    <SelectField
                      value={filters.logLevel}
                      onChange={(event) =>
                        updateFilter("logLevel", event.target.value)
                      }
                    >
                      <option>All Levels</option>
                      <option>Info</option>
                      <option>Warning</option>
                      <option>Error</option>
                    </SelectField>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-medium text-slate-500">
                      Gateway
                    </span>
                    <SelectField
                      value={filters.gateway}
                      onChange={(event) =>
                        updateFilter("gateway", event.target.value)
                      }
                    >
                      <option>All Gateways</option>
                      <option>Razorpay</option>
                      <option>PhonePe</option>
                      <option>Cashfree</option>
                    </SelectField>
                  </label>
                </div>
              )}

              <div className="overflow-x-auto border-t border-slate-100">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#F0F2FF] text-[10px] font-semibold text-slate-600">
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">Log ID</th>
                      <th className="px-4 py-3">Payment ID</th>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Gateway</th>
                      <th className="px-4 py-3">Event Type</th>
                      <th className="px-4 py-3">Level</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredLogs.map((log, index) => {
                      const selected = selectedLog?.logId === log.logId;

                      return (
                        <tr
                          key={log.logId}
                          onClick={() => setSelectedLog(log)}
                          className={`cursor-pointer border-b border-slate-100 text-[11px] transition last:border-0 ${
                            selected
                              ? "bg-indigo-100/80"
                              : index % 2 === 1
                                ? "bg-indigo-50/70 hover:bg-indigo-100/70"
                                : "bg-white hover:bg-indigo-50/70"
                          }`}
                        >
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-500">
                            {log.timestamp}
                          </td>

                          <td className="px-4 py-3 font-semibold text-slate-700">
                            {log.logId}
                          </td>

                          <td className="px-4 py-3">
                            <span className="font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-2">
                              {log.paymentId}
                            </span>
                          </td>

                          <td className="px-4 py-3 text-slate-600">
                            {log.user}
                          </td>

                          <td className="px-4 py-3">
                            <span
                              className={`rounded px-2 py-1 text-[7px] font-bold uppercase ${
                                gatewayStyle[log.gateway]
                              }`}
                            >
                              {log.gateway}
                            </span>
                          </td>

                          <td className="px-4 py-3 text-slate-600">
                            {log.eventType}
                          </td>

                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2 py-1 text-[8px] font-semibold ${
                                levelStyle[log.level]
                              }`}
                            >
                              {log.level}
                            </span>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredLogs.length === 0 && (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-4 py-12 text-center text-sm text-slate-400"
                        >
                          No payment logs found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
                <p className="text-[10px] text-slate-500">
                  Showing 1-{Math.max(filteredLogs.length, 1)} of 1.2M logs
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                    className="rounded-lg bg-[#E8EEFF] px-4 py-2 text-[10px] font-medium text-slate-600 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-[10px] font-semibold text-white transition hover:bg-indigo-700"
                  >
                    Next
                  </button>
                </div>
              </div>
            </section>

            <aside className="space-y-5">
              <GatewayHealthCard />
              <LatencyCard />
              <LiveFeedCard />

              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-600 shadow-sm hover:bg-slate-50"
              >
                <RefreshCw size={14} />
                Refresh Logs
              </button>

              {!liveMonitoring ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <p className="flex items-center gap-2 text-[10px] font-semibold text-amber-700">
                    <AlertCircle size={13} />
                    Live monitoring is paused.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-3">
                  <p className="flex items-center gap-2 text-[10px] font-semibold text-indigo-700">
                    <Radio size={13} className="animate-pulse" />
                    Receiving live payment events.
                  </p>
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>

      <PaymentLogModelbox
        isOpen={Boolean(selectedLog)}
        log={selectedLog}
        onClose={() => setSelectedLog(null)}
        onRetry={handleRetry}
        onReportIssue={handleReportIssue}
      />
    </>
  );
};

export default PaymentLogs;
