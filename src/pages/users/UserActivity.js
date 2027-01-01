import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Activity } from "lucide-react";
import UserDetailsModal from "./UserDetailsModal";
import { getStats, getFeed, getLogs, getAnalytics, getTelemetry, endSession } from "../../api/ActivityApi";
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

const riskTone = {
  Low: "bg-emerald-50 text-emerald-600",
  Medium: "bg-amber-50 text-amber-600",
  High: "bg-rose-50 text-rose-600",
};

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

const STATS = [
  ["activeUsers", "Active Users"], ["onlineNow", "Online Now"], ["dau", "DAU"], ["mau", "MAU"],
  ["logins", "Logins"], ["voiceCalls", "Voice Calls"], ["coinTransactions", "Coin Transactions"],
  ["avgSessionMinutes", "Avg Session (min)"],
];
const COLORS = ["#4f46e5", "#a78bfa", "#fbbf24", "#94a3b8"];
const errorText = (e) => e.response?.data?.message || e.message;
const when = (v) => (v ? new Date(v).toLocaleString("en-IN") : "—");
const initials = (name) => name?.slice(0, 2).toUpperCase() || "U";

const toRow = (l) => ({
  id: l.id, userId: l.userId, user: l.user.fullName, name: l.user.fullName, avatar: initials(l.user.fullName),
  type: l.activityType, action: l.activityType, device: l.deviceInfo || "—", ip: l.ipAddress || "—",
  location: l.location || "—", time: when(l.createdAt), meta: when(l.createdAt),
  risk: l.riskLevel[0].toUpperCase() + l.riskLevel.slice(1),
});

const UserActivity = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeEntry, setActiveEntry] = useState(null);
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({});
  const [feed, setFeed] = useState([]);
  const [analytics, setAnalytics] = useState({ dailyActive: [], platforms: [], alerts: [] });
  const [logs, setLogs] = useState({ rows: [], total: 0 });
  const [reload, setReload] = useState(0);
  const closeProfile = useCallback(() => setProfile(null), []);

  useEffect(() => {
    const fail = (e) => toast.error(errorText(e), { id: "activity" });
    getStats().then(setStats).catch(fail);
    getFeed().then((list) => setFeed(list.map(toRow))).catch(fail);
    getAnalytics().then(setAnalytics).catch(fail);
  }, [reload]);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      getLogs({ page, limit: pageSize, ...(search.trim() && { search: search.trim() }) })
        .then((d) => !ignore && setLogs({ rows: d.logs.map(toRow), total: d.pagination.total }))
        .catch((e) => !ignore && toast.error(errorText(e), { id: "activity" }));
    }, 300);
    return () => { ignore = true; clearTimeout(timer); };
  }, [search, page, pageSize, reload]);

  const totalSessions = analytics.platforms.reduce((sum, p) => sum + p.count, 0);
  const platformUsage = analytics.platforms.map((p, i) => ({
    name: p.name, value: Math.round((p.count / totalSessions) * 100), color: COLORS[i % COLORS.length],
  }));

  const openTelemetry = async (row) => {
    try {
      const { timeline, sessions } = await getTelemetry(row.userId);
      const current = sessions.find((s) => s.isActive);
      setActiveEntry({
        ...row,
        sessionId: current?.id,
        session: current ? "Active Session" : "No Active Session",
        ip: current?.ipAddress || row.ip,
        osBrowser: [current?.os, current?.deviceInfo].filter(Boolean).join(" · ") || row.device,
        timeline: timeline.map((t) => ({ label: t.activityType, meta: when(t.createdAt), icon: Activity })),
        loginHistory: sessions.map((s) => ({ location: s.location || s.ipAddress || "Unknown", meta: when(s.startedAt), result: "SUCCESS" })),
      });
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  const terminate = async () => {
    if (!window.confirm(`Terminate this session of ${activeEntry.name}?`)) return;
    try {
      await endSession(activeEntry.sessionId);
      toast.success("Session ended");
      setActiveEntry(null);
      setReload((n) => n + 1);
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  const openProfile = async () => {
    try {
      const u = (await axios.get(`${process.env.REACT_APP_API}/api/users/${activeEntry.userId}`)).data.data;
      setActiveEntry(null);
      setProfile({
        ...u, name: u.fullName, avatar: initials(u.fullName), phone: `${u.mobileCountryCode} ${u.mobileNumber}`,
        location: [u.city, u.state].filter(Boolean).join(", "), language: u.languages?.join(", "),
        wallet: u.wallet?.balance, coins: u.wallet?.coins, calls: u.totalCalls, subscription: u.subscription,
        activity: activeEntry.timeline,
      });
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  // CSV of the current search (first 100 records)
  const exportCsv = async () => {
    try {
      const d = await getLogs({ limit: 100, ...(search.trim() && { search: search.trim() }) });
      const keys = ["user", "type", "device", "ip", "location", "time", "risk"];
      const cell = (v) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
      const csv = [keys, ...d.logs.map(toRow).map((r) => keys.map((k) => r[k]))].map((r) => r.map(cell).join(",")).join("\n");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      link.download = "user-activity.csv";
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (e) {
      toast.error(errorText(e));
    }
  };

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
          <button data-unwired className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <SlidersHorizontal className="h-4 w-4" /> Advanced Filter
          </button>
          <button onClick={exportCsv} className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <Download className="h-4 w-4" /> Export
          </button>
          <button data-unwired className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 shadow-sm">
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {STATS.map(([key, label]) => <StatCard key={key} label={label} value={stats[key] ?? "—"} />)}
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
              <button data-unwired className="text-xs font-medium text-indigo-600">View All</button>
            </div>
            <div className="space-y-3">
              {feed.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => openTelemetry(f)}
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
              data={logs.rows}
              rowKey="id"
              emptyMessage="No matching activity found"
              stickyHeader={false}
              className="border-0 shadow-none"
            />

            <TablePagination
              page={page}
              pageSize={pageSize}
              totalItems={logs.total}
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
                  <LineChart data={analytics.dailyActive}>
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
                  <LineChart data={[]}>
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
                  <p className="text-base font-bold text-gray-800">{platformUsage[0]?.value ?? 0}%</p>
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
              {analytics.alerts.map(toRow).map((a) => (
                <div key={a.id} className="rounded-xl border border-rose-100 bg-white p-3">
                  <p className="flex items-center gap-1.5 text-sm font-medium text-gray-700">
                    <ShieldAlert className="h-3.5 w-3.5 text-rose-500" /> {a.type}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">{a.name} · {a.time}</p>
                  <button onClick={() => openTelemetry(a)} className="mt-2 text-xs font-medium text-indigo-600">View</button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Telemetry modal — opens when a Live Activity Feed row is clicked */}
      <UserTelemetryModal entry={activeEntry} onClose={() => setActiveEntry(null)} onEndSession={terminate} onProfile={openProfile} />
      <UserDetailsModal user={profile} onClose={closeProfile} />
    </div>
  );
};

export default UserActivity;