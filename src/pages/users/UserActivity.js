import React, { useMemo, useState } from "react";
import {
  SlidersHorizontal, Download, RefreshCw, ChevronRight,
  Smartphone, AlertTriangle, ShieldAlert,
} from "lucide-react";
import {
  LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer,
} from "recharts";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import TableSearch from "../../components/table/TableSearch";
import UserTelemetryModal from "./UserTelemetryModal";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to activity.service.js            */
/* ------------------------------------------------------------------ */

const statCards = [
  { label: "Active Users", value: "12.4k", delta: "-4%", up: false },
  { label: "Online Now", value: "1,208", delta: "live", up: true, dot: true },
  { label: "DAU", value: "8.2k", delta: "+6%", up: true },
  { label: "MAU", value: "45.9k", delta: "+3%", up: true },
  { label: "Logins", value: "18.1k", delta: "+9%", up: true },
  { label: "Voice Calls", value: "3.4k", delta: "+2%", up: true },
  { label: "Coin Trans.", value: "942", delta: "+15%", up: true },
  { label: "Avg Session", value: "14m", delta: "+1m", up: true },
];

// The extra fields (userId, ip, osBrowser, battery, connection, timeline,
// loginHistory) back the UserTelemetryModal detail view — once
// activity.service.js returns these for real, nothing on the modal side
// needs to change, just the source of this array.
const liveFeed = [
  {
    name: "Liam Chen", avatar: "LC", action: "Initiated a voice call", meta: "iPhone 15 · Mobile App", time: "Just now",
    userId: "#LF-9821105", ip: "192.168.12.44", osBrowser: "iOS 17.4 · Safari", battery: "84%", connection: "WiFi (5G)",
    timeline: [
      { label: "Initiated Voice Call", meta: "Connected to User #8821 · 14:45" },
      { label: "App Foregrounded", meta: "14:42" },
      { label: "Authenticated (FaceID)", meta: "14:41" },
    ],
    loginHistory: [
      { location: "Lagos, Nigeria", meta: "Today, 09:12 AM", result: "SUCCESS" },
      { location: "Lagos, Nigeria", meta: "Yesterday, 11:45 PM", result: "SUCCESS" },
    ],
  },
  {
    name: "Sophia Miller", avatar: "SM", action: "Purchased 500 coins", meta: "Chrome · Windows 11", time: "2m ago",
    userId: "#LF-7734210", ip: "86.24.118.3", osBrowser: "Windows 11 · Chrome", battery: "—", connection: "WiFi",
    timeline: [
      { label: "Purchased 500 Coins", meta: "Order #CN-5521 · 13:03" },
      { label: "Opened Wallet", meta: "13:02" },
    ],
    loginHistory: [
      { location: "Manchester, UK", meta: "Today, 12:40 PM", result: "SUCCESS" },
    ],
  },
  {
    name: "Noah Rodriguez", avatar: "NR", action: "New device login", meta: "Safari · macOS Sonoma", time: "5m ago",
    userId: "#LF-3390871", ip: "204.11.9.20", osBrowser: "macOS Sonoma · Safari", battery: "—", connection: "Ethernet",
    timeline: [
      { label: "New Device Login", meta: "Unrecognized device · 12:58" },
      { label: "Authenticated (Password)", meta: "12:57" },
    ],
    loginHistory: [
      { location: "Austin, US", meta: "Today, 07:58 AM", result: "SUCCESS" },
    ],
  },
];

// In a real page this comes from activity.service.js, already paginated
// server-side (page/pageSize as query params, totalItems + search term
// sent along in the request). Flat array + client slice here is a
// stand-in for that — same wiring pattern as the other list pages.
const allActivity = [
  { id: "ACT-1", user: "Emma Watson", type: "Profile Update", device: "Android", ip: "192.168.1.1", location: "London, UK", time: "14:22:10", risk: "Low" },
  { id: "ACT-2", user: "James Cooper", type: "Failed Login", device: "iOS", ip: "192.21.41.9", location: "New York, US", time: "14:55:33", risk: "Medium" },
  { id: "ACT-3", user: "Elena Stark", type: "Large Transaction", device: "Desktop", ip: "45.122.302", location: "Berlin, DE", time: "13:58:12", risk: "High" },
  { id: "ACT-4", user: "Ravi Kapoor", type: "Password Change", device: "Android", ip: "10.0.44.2", location: "Mumbai, IN", time: "12:04:51", risk: "Low" },
  { id: "ACT-5", user: "Mia Torres", type: "Failed Login", device: "iOS", ip: "172.16.9.3", location: "Madrid, ES", time: "11:47:02", risk: "Medium" },
];

// Real totalItems (250) doesn't match the mock array length on purpose —
// it stands in for "the full server-side count" while allActivity is
// just today's sample page of data to demo against.
const TOTAL_RECORDS = 250;

const riskTone = {
  Low: "bg-emerald-50 text-emerald-600",
  Medium: "bg-amber-50 text-amber-600",
  High: "bg-rose-50 text-rose-600",
};

const dailyActiveTrend = [10, 14, 12, 18, 16, 22, 26, 24, 30].map((v, i) => ({ i, v }));
const sessionDurationTrend = [8, 12, 9, 15, 11, 17, 13, 19, 16].map((v, i) => ({ i, v }));

const platformUsage = [
  { name: "Mobile App", value: 75, color: "#4f46e5" },
  { name: "Desktop Web", value: 18, color: "#a78bfa" },
  { name: "Mobile Web", value: 7, color: "#fbbf24" },
];

const criticalAlerts = [
  { title: "Login from New Device", detail: "User ID #601-4 · Lagos", action: "Investigate Session" },
  { title: "Failed Login Attempts", detail: "5 attempts · IP 88.24.10.6", action: "Investigate Session" },
];

/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

function Card({ className = "", children }) {
  return (
    <div className={`rounded-2xl border border-gray-100 bg-white p-5 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

function StatCard({ label, value, delta, up, dot }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
      <p className="truncate text-[11px] text-gray-400">{label}</p>
      <p className="mt-1 text-base font-bold text-gray-800">{value}</p>
      <span className={`mt-1 flex items-center gap-1 text-[11px] font-medium ${up ? "text-emerald-600" : "text-rose-600"}`}>
        {dot && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
        {delta}
      </span>
    </div>
  );
}

// Column config for Historical Activity. USER and ACTIVITY TYPE are
// plain text (DataTable's default cell handles those fine without a
// `render`); DEVICE/IP and RISK LEVEL need custom rendering.
const activityColumns = [
  { key: "user", label: "User", render: (row) => <span className="font-medium text-gray-700">{row.user}</span> },
  { key: "type", label: "Activity Type", render: (row) => <span className="text-gray-600">{row.type}</span> },
  {
    key: "device",
    label: "Device / IP",
    render: (row) => (
      <>
        <p className="flex items-center gap-1.5 text-gray-700">
          <Smartphone className="h-3.5 w-3.5 text-gray-400" /> {row.device}
        </p>
        <p className="text-xs text-gray-400">{row.ip}</p>
      </>
    ),
  },
  { key: "location", label: "Location", render: (row) => <span className="text-gray-600">{row.location}</span> },
  { key: "time", label: "Time", render: (row) => <span className="text-gray-400">{row.time}</span> },
  {
    key: "risk",
    label: "Risk Level",
    render: (row) => (
      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${riskTone[row.risk]}`}>
        {row.risk}
      </span>
    ),
  },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const UserActivity = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeEntry, setActiveEntry] = useState(null);

  // Client-side filter + slice over the mock array. Once
  // activity.service.js is live, `search` gets sent as a query param
  // instead, and the server returns an already-filtered, already-paged
  // response — this block goes away entirely.
  const filteredActivity = useMemo(() => {
    if (!search.trim()) return allActivity;
    const q = search.toLowerCase();
    return allActivity.filter((row) =>
      [row.user, row.type, row.location, row.device].some((field) =>
        field.toLowerCase().includes(q)
      )
    );
  }, [search]);

  const paginatedActivity = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredActivity.slice(start, start + pageSize);
  }, [filteredActivity, page, pageSize]);

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* Breadcrumb */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="flex items-center gap-1 text-xs text-gray-400">
            Dashboard <ChevronRight className="h-3 w-3" /> User Management <ChevronRight className="h-3 w-3" />
            <span className="font-medium text-gray-700">User Activity</span>
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-800">User Activity</h1>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <SlidersHorizontal className="h-4 w-4" /> Advanced Filter
          </button>
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <Download className="h-4 w-4" /> Export
          </button>
          <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 shadow-sm">
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {statCards.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Main two-column layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        {/* Left column */}
        <div className="space-y-4">
          {/* Live Activity Feed */}
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-800">Live Activity Feed</h3>
                <span className="flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> LIVE
                </span>
              </div>
              <button className="text-xs font-medium text-indigo-600">View All</button>
            </div>
            <div className="space-y-3">
              {liveFeed.map((f) => (
                <button
                  key={f.name}
                  type="button"
                  onClick={() => setActiveEntry(f)}
                  className="flex w-full items-center justify-between rounded-xl text-left transition-colors hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
                      {f.avatar}
                    </span>
                    <div>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">{f.name}</span> {f.action}
                      </p>
                      <p className="text-xs text-gray-400">{f.meta}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">{f.time}</span>
                </button>
              ))}
            </div>
          </Card>

          {/* Historical Activity */}
          <Card>
            <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-semibold text-gray-800">Historical Activity</h3>
              <TableSearch
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPage(1); // reset to first page whenever the search term changes
                }}
                placeholder="Quick search..."
                className="w-full sm:w-64"
              />
            </div>

            <DataTable
              columns={activityColumns}
              data={paginatedActivity}
              rowKey="id"
              emptyMessage="No matching activity found"
              stickyHeader={false}
              className="border-0 shadow-none"
            />

            <TablePagination
              page={page}
              pageSize={pageSize}
              totalItems={search.trim() ? filteredActivity.length : TOTAL_RECORDS}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          <Card>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Engagement Analytics
            </h3>

            <div className="mb-4">
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="text-gray-600">Daily Active Users</span>
                <span className="text-xs font-semibold text-emerald-600">+12%</span>
              </div>
              <div className="h-16">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyActiveTrend}>
                    <Line type="monotone" dataKey="v" stroke="#4f46e5" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mb-4">
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="text-gray-600">Avg Session Duration</span>
                <span className="text-xs font-semibold text-gray-700">14m 12s</span>
              </div>
              <div className="h-16">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sessionDurationTrend}>
                    <Line type="monotone" dataKey="v" stroke="#a855f7" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm text-gray-600">Platform Usage</p>
              <div className="relative h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={platformUsage} dataKey="value" innerRadius={38} outerRadius={54} paddingAngle={3}>
                      {platformUsage.map((e) => <Cell key={e.name} fill={e.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <p className="text-base font-bold text-gray-800">{platformUsage[0].value}%</p>
                </div>
              </div>
              <div className="mt-2 space-y-1">
                {platformUsage.map((p) => (
                  <div key={p.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-gray-500">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} /> {p.name}
                    </span>
                    <span className="font-medium text-gray-700">{p.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="border-rose-100 bg-rose-50/40">
            <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-rose-600">
              <AlertTriangle className="h-3.5 w-3.5" /> Critical Alerts
            </h3>
            <div className="space-y-3">
              {criticalAlerts.map((a) => (
                <div key={a.title} className="rounded-xl border border-rose-100 bg-white p-3">
                  <p className="flex items-center gap-1.5 text-sm font-medium text-gray-700">
                    <ShieldAlert className="h-3.5 w-3.5 text-rose-500" /> {a.title}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">{a.detail}</p>
                  <button className="mt-2 text-xs font-medium text-indigo-600">{a.action}</button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Telemetry modal — opens when a Live Activity Feed row is clicked */}
      <UserTelemetryModal entry={activeEntry} onClose={() => setActiveEntry(null)} />
    </div>
  );
};

export default UserActivity;