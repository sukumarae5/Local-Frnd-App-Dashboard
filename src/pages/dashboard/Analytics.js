import React, { useState } from "react";
import {
  Users, Radio, Phone, Coins, Wallet, TrendingUp, Landmark,
  Download, ChevronDown, Globe2, Server, Database, ShieldCheck,
  CreditCard, Star, FileText, Mic, BarChart3, Settings2,
} from "lucide-react";
import {
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  ResponsiveContainer, XAxis,
} from "recharts";
import DataTable from "../../components/table/DataTable";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to analytics.service.js           */
/* ------------------------------------------------------------------ */

const statCards = [
  { label: "Total Users", value: "82.4k", badge: "+6%", tone: "text-emerald-600", icon: Users, tint: "bg-indigo-50 text-indigo-600" },
  { label: "Active Users", value: "12.6k", badge: "+9%", tone: "text-emerald-600", icon: Users, tint: "bg-violet-50 text-violet-600" },
  { label: "Online RJs", value: "1,340", badge: "Steady", tone: "text-amber-600", icon: Radio, tint: "bg-amber-50 text-amber-600" },
  { label: "Live Calls", value: "312", badge: "-3%", tone: "text-rose-600", icon: Phone, tint: "bg-rose-50 text-rose-600" },
  { label: "Today's Revenue", value: "$21,450", badge: "+14%", tone: "text-emerald-600", icon: Coins, tint: "bg-blue-50 text-blue-600" },
  { label: "Monthly Rev.", value: "$84.6k", badge: "+5%", tone: "text-emerald-600", icon: TrendingUp, tint: "bg-emerald-50 text-emerald-600" },
  { label: "Wallet Balance", value: "$1.2M", badge: "Stable", tone: "text-amber-600", icon: Wallet, tint: "bg-orange-50 text-orange-600" },
  { label: "Coins Sold", value: "450k", badge: "+18%", tone: "text-emerald-600", icon: Landmark, tint: "bg-purple-50 text-purple-600" },
];

const revenueByRange = {
  Daily: [22, 30, 26, 40, 34, 48, 42].map((v, i) => ({ label: `D${i + 1}`, value: v })),
  Weekly: [30, 45, 38, 55, 48, 66, 60].map((v, i) => ({ label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i], value: v })),
  Monthly: [20, 35, 32, 50, 46, 60, 58, 66, 62, 72, 70, 80].map((v, i) => ({ label: `M${i + 1}`, value: v })),
};

const revenueSources = [
  { name: "Coin Packs", value: 65, color: "#4f46e5" },
  { name: "Subscription", value: 25, color: "#a78bfa" },
  { name: "Others", value: 10, color: "#fbbf24" },
];

const userGrowth = [10, 14, 12, 20, 18, 26, 24, 32, 30, 40, 38, 48].map((v, i) => ({ i, v }));

const callAnalytics = [
  { label: "Completed", percent: 78, color: "#4f46e5" },
  { label: "Missed", percent: 12, color: "#fbbf24" },
  { label: "Rejected", percent: 10, color: "#f43f5e" },
];

const systemStatus = [
  { label: "Gateway", icon: Server, tone: "bg-emerald-50 text-emerald-600" },
  { label: "API", icon: ShieldCheck, tone: "bg-emerald-50 text-emerald-600" },
  { label: "DB", icon: Database, tone: "bg-emerald-50 text-emerald-600" },
  { label: "Payment", icon: CreditCard, tone: "bg-emerald-50 text-emerald-600" },
];

const systemLoad = [
  { label: "CPU Utilization", percent: 38, color: "#4f46e5" },
  { label: "Memory Usage", percent: 54, color: "#a78bfa" },
  { label: "Storage Capacity", percent: 71, color: "#fbbf24" },
];

const transactions = [
  { id: "#TX-1", name: "Alex Rivers", method: "Credit Card", amount: "$49.00" },
  { id: "#TX-2", name: "Sara Smith", method: "Wallet", amount: "$120.00" },
  { id: "#TX-3", name: "Jeba Don", method: "PayPal", amount: "$25.50" },
];

// Column config for the Latest Transactions DataTable.
// Kept next to the mock data on purpose — swap `transactions` for a
// real API response and these column defs barely need to change.
const transactionColumns = [
  { key: "id", label: "ID", width: "90px", render: (row) => <span className="text-gray-400">{row.id}</span> },
  { key: "name", label: "User", render: (row) => <span className="font-medium text-gray-700">{row.name}</span> },
  { key: "method", label: "Method", render: (row) => <span className="text-gray-400">{row.method}</span> },
  { key: "amount", label: "Amount", align: "right", render: (row) => <span className="text-gray-700">{row.amount}</span> },
];

const recentCalls = [
  { name: "Nina Ruiz", duration: "13m 40s", coins: 240, rating: 4.9 },
  { name: "Kabir Gopal", duration: "6m 12s", coins: 105, rating: 4.5 },
];

const topRJs = [
  { name: "RJ Aria", percent: 91 },
  { name: "RJ Zephyr", percent: 78 },
];

const efficiency = [
  { label: "Onboarding Success Rate", percent: 88, color: "#4f46e5" },
  { label: "Support Resolution Rate", percent: 74, color: "#a78bfa" },
];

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
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            Last 30 Days <ChevronDown className="h-4 w-4" />
          </button>
          <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm">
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
              <p className="text-lg font-bold text-gray-800">$2.4k</p>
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
          <p className="mb-3 text-xs text-gray-400">Registration trends over 12 months</p>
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
          <p className="mb-1 text-xs text-gray-400">Status breakdown for the last 7 days</p>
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
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600">142 Countries</span>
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
            <button className="text-xs font-medium text-indigo-600">View All</button>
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
            <button className="text-xs font-medium text-indigo-600">Monitor</button>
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
              <button key={label} className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 py-3 text-[11px] font-medium text-gray-600 hover:bg-gray-50">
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