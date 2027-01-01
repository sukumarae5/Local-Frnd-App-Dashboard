import React, { useState } from "react";
import {
  Users, Radio, Phone, Coins, Wallet, TrendingUp, Landmark,
  Download, ChevronDown, Globe2, 
  Star, FileText, Mic, BarChart3, Settings2,
} from "lucide-react";
import {
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  ResponsiveContainer, XAxis,
} from "recharts";
import DataTable from "../../components/table/DataTable";
import useDashboardData, { count, money } from "./useDashboardData";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to analytics.service.js           */
/* ------------------------------------------------------------------ */






const systemStatus = []; // no API provides this yet

const systemLoad = []; // no API provides this yet


// Column config for the Latest Transactions DataTable.
// Kept next to the mock data on purpose — swap `transactions` for a
// real API response and these column defs barely need to change.
const transactionColumns = [
  { key: "id", label: "ID", width: "90px", render: (row) => <span className="text-gray-400">{row.id}</span> },
  { key: "name", label: "User", render: (row) => <span className="font-medium text-gray-700">{row.name}</span> },
  { key: "method", label: "Method", render: (row) => <span className="text-gray-400">{row.method}</span> },
  { key: "amount", label: "Amount", align: "right", render: (row) => <span className="text-gray-700">{row.amount}</span> },
];

const recentCalls = []; // no API provides this yet


const efficiency = []; // no API provides this yet

const quickActions = [
  { label: "Reports", icon: FileText },
  { label: "RJ Tools", icon: Mic },
  { label: "System", icon: BarChart3 },
  { label: "Audit Logs", icon: Settings2 },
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

function StatCard({ label, value, badge, tone, icon: Icon, tint }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between">
        <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${tint}`}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <span className={`text-[11px] font-semibold ${tone}`}>{badge}</span>
      </div>
      <p className="mt-2 text-sm font-bold text-gray-800">{value}</p>
      <p className="truncate text-[11px] text-gray-400">{label}</p>
    </div>
  );
}

function ProgressRow({ label, percent, color }) {
  return (
    <div className="py-2">
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="font-semibold text-gray-700">{percent}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-gray-100">
        <div className="h-2 rounded-full" style={{ width: `${percent}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const Analytics = ({ admin }) => {
  const [range, setRange] = useState("Weekly");
  const { overview, stats, revenueByRange, sources: revenueSources, growth: userGrowth, topRJs: top, payments } = useDashboardData();
  const { users, rjs, calls, revenue } = overview;
  const statCards = [
    ["Total Users", count(users?.total), Users, "bg-indigo-50 text-indigo-600"],
    ["Active Users", count(users?.active), Users, "bg-violet-50 text-violet-600"],
    ["Online RJs", count(rjs?.online), Radio, "bg-amber-50 text-amber-600"],
    ["Live Calls", count(calls?.live?.total), Phone, "bg-rose-50 text-rose-600"],
    ["Today's Revenue", money(revenue?.today?.amount), Coins, "bg-blue-50 text-blue-600"],
    ["Monthly Rev.", money(revenue?.thisMonth?.amount), TrendingUp, "bg-emerald-50 text-emerald-600"],
    ["New Today", count(users?.newToday), Wallet, "bg-orange-50 text-orange-600"],
    ["Successful Payments", count(stats.successCount), Landmark, "bg-purple-50 text-purple-600"],
  ].map(([label, value, icon, tint]) => ({ label, value, icon, tint, badge: "", tone: "" }));
  const today = calls?.today;
  const done = today?.total ? Math.round((today.completed / today.total) * 100) : 0;
  const callAnalytics = [
    { label: "Completed", percent: done, color: "#4f46e5" },
    { label: "Not completed", percent: today?.total ? 100 - done : 0, color: "#fbbf24" },
  ];
  const transactions = payments.map((p) => ({
    id: p.displayCode || p.id,
    name: p.user?.fullName || "Unknown user",
    method: p.paymentMethod || p.gateway || "—",
    amount: money(p.totalAmount),
  }));
  const busiest = Math.max(1, ...top.map((r) => r.completedCalls));
  const topRJs = top.map((r) => ({ name: r.name || r.displayCode || "RJ", percent: Math.round((r.completedCalls / busiest) * 100) }));

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">
            Good Morning{admin?.name ? `, ${admin.name}` : ", Admin"}
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Here's what's happening on LokalFrnd today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button data-unwired className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            Last 30 Days <ChevronDown className="h-4 w-4" />
          </button>
          <button data-unwired className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm">
            <Download className="h-4 w-4" /> Export Report
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
        {statCards.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Revenue Analytics + Revenue Sources */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-800">Revenue Analytics</h3>
              <p className="text-xs text-gray-400">Comprehensive financial performance over time</p>
            </div>
            <div className="flex rounded-full bg-gray-50 p-1 text-xs font-medium">
              {Object.keys(revenueByRange).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`rounded-full px-3 py-1 transition ${range === r ? "bg-indigo-600 text-white" : "text-gray-500"}`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByRange[range]}>
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#c7d2fe" barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-800">Revenue Sources</h3>
          <p className="mb-2 text-xs text-gray-400">Breakdown by channel</p>
          <div className="relative h-36">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={revenueSources} dataKey="value" innerRadius={44} outerRadius={62} paddingAngle={3}>
                  {revenueSources.map((e) => <Cell key={e.name} fill={e.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-lg font-bold text-gray-800">{money(stats.totalRevenue)}</p>
              <p className="text-xs text-gray-400">Today</p>
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            {revenueSources.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-gray-500">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} /> {s.name}
                </span>
                <span className="font-medium text-gray-700">{s.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* User Growth + Call Analytics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="font-semibold text-gray-800">User Growth</h3>
          <p className="mb-3 text-xs text-gray-400">New users over the last 30 days</p>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={userGrowth}>
                <defs>
                  <linearGradient id="ug3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="v" stroke="#4f46e5" strokeWidth={2} fill="url(#ug3)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-800">Call Analytics</h3>
          <p className="mb-1 text-xs text-gray-400">Calls today</p>
          {callAnalytics.map((c) => <ProgressRow key={c.label} label={c.label} percent={c.percent} color={c.color} />)}
        </Card>
      </div>

      {/* Global User Density + Live System Status */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="!p-0 overflow-hidden">
          <div className="flex items-center justify-between p-5 pb-3">
            <div>
              <h3 className="font-semibold text-gray-800">Global User Density</h3>
              <p className="text-xs text-gray-400">Real-time user heat map</p>
            </div>
            
          </div>
          <div className="flex h-36 items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
            <Globe2 className="h-9 w-9 text-amber-400/70" />
          </div>
        </Card>

        <Card>
          <div className="mb-3">
            <h3 className="font-semibold text-gray-800">Live System Status</h3>
            <p className="text-xs text-gray-400">Operational infrastructure health</p>
          </div>
          <div className="mb-4 grid grid-cols-4 gap-2">
            {systemStatus.map(({ label, icon: Icon, tone }) => (
              <div key={label} className={`flex flex-col items-center gap-1 rounded-xl py-3 ${tone}`}>
                <Icon className="h-4 w-4" />
                <span className="text-[11px] font-medium">{label}</span>
              </div>
            ))}
          </div>
          {systemLoad.map((s) => <ProgressRow key={s.label} label={s.label} percent={s.percent} color={s.color} />)}
        </Card>
      </div>

      {/* Latest Transactions + Live/Recent Calls */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Latest Transactions</h3>
            <button data-unwired className="text-xs font-medium text-indigo-600">View All</button>
          </div>
          <DataTable
            columns={transactionColumns}
            data={transactions}
            rowKey="id"
            stickyHeader={false}
            className="border-0 shadow-none"
          />
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Live / Recent Calls</h3>
            <button data-unwired className="text-xs font-medium text-indigo-600">Monitor</button>
          </div>
          <div className="space-y-3">
            {recentCalls.map((c) => (
              <div key={c.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
                    {c.name.split(" ").map((n) => n[0]).join("")}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-700">{c.name}</p>
                    <p className="text-xs text-gray-400">{c.duration} · {c.coins} coins</p>
                  </div>
                </div>
                <span className="flex items-center gap-1 text-sm font-medium text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{c.rating}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Top RJ Performance + Quick Actions + Efficiency */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_240px_260px]">
        <Card>
          <h3 className="mb-4 font-semibold text-gray-800">Top 10 RJ Performance</h3>
          <div className="space-y-4">
            {topRJs.map((r) => (
              <div key={r.name}>
                <div className="mb-1.5 flex items-center gap-2 text-sm">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 text-[10px] font-semibold text-indigo-600">
                    {r.name.split(" ").map((n) => n[0]).join("")}
                  </span>
                  <span className="font-medium text-gray-700">{r.name}</span>
                  <span className="ml-auto text-gray-400">{r.percent}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-gray-100">
                  <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${r.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold text-gray-800">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map(({ label, icon: Icon }) => (
              <button data-unwired key={label} className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 py-3 text-[11px] font-medium text-gray-600 hover:bg-gray-50">
                <Icon className="h-4 w-4 text-indigo-600" /> {label}
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold text-gray-800">Efficiency</h3>
          {efficiency.map((e) => <ProgressRow key={e.label} label={e.label} percent={e.percent} color={e.color} />)}
        </Card>
      </div>
    </div>
  );
};

export default Analytics;