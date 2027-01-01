import React, { useState } from "react";
import {
  DollarSign, Users, Radio, Percent, Wallet, TrendingUp, Star,
  Download, Upload, FileText, ChevronDown, Sparkles, ArrowUpRight,
  ArrowDownRight, 
} from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  ResponsiveContainer, Tooltip, XAxis,
} from "recharts";
import DataTable from "../../components/table/DataTable";
import useDashboardData, { count, money } from "./useDashboardData";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to reports.service.js             */
/* ------------------------------------------------------------------ */

// `color` + `spark` added so each card can render a small trend line
// tinted to match its own icon color, instead of no chart at all.







// Column config for Top Performing RJs. The avatar-initials + name combo
// and the inline performance bar both need custom `render`, so they stay
// as JSX here rather than plain field access.
const topRJColumns = [
  {
    key: "name",
    label: "RJ",
    render: (row) => (
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
          {row.name.split(" ").map((n) => n[0]).join("")}
        </span>
        <span className="font-medium text-gray-700">{row.name}</span>
      </div>
    ),
  },
  { key: "id", label: "ID", render: (row) => <span className="text-gray-400">{row.id}</span> },
  { key: "revenue", label: "Revenue", render: (row) => <span className="text-gray-700">{row.revenue}</span> },
  {
    key: "rating",
    label: "Rating",
    render: (row) => (
      <span className="flex items-center gap-1 text-amber-500">
        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{row.rating}
      </span>
    ),
  },
  {
    key: "percent",
    label: "Performance",
    render: (row) => (
      <div className="h-1.5 w-24 rounded-full bg-gray-100">
        <div className="h-1.5 rounded-full bg-indigo-600" style={{ width: `${row.percent}%` }} />
      </div>
    ),
  },
];

const insights = []; // no API provides this yet


// Recent Withdrawals: headerless list-style table in the original markup
// (no <thead>). hideHeader keeps that same compact look with DataTable.
const withdrawalColumns = [
  { key: "name", label: "Name", render: (row) => <span className="font-medium text-gray-700">{row.name}</span> },
  { key: "amount", label: "Amount", render: (row) => <span className="text-gray-500">{row.amount}</span> },
  { key: "status", label: "Status", render: (row) => <StatusPill status={row.status} /> },
];


const transactionLogColumns = [
  { key: "id", label: "ID", render: (row) => <span className="text-gray-400">{row.id}</span> },
  { key: "amount", label: "Amount", render: (row) => <span className="font-medium text-gray-700">{row.amount}</span> },
  { key: "date", label: "Date", render: (row) => <span className="text-gray-400">{row.date}</span> },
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

function StatCard({ label, value, delta, up, icon: Icon, tint, color, spark }) {
  const chartData = spark.map((v, i) => ({ i, v }));

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}>
          <Icon className="h-5 w-5" />
        </div>
        <span className={`flex items-center gap-0.5 text-xs font-medium ${up ? "text-emerald-600" : "text-rose-600"}`}>
          {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}{delta}
        </span>
      </div>
      <p className="mt-4 text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-400">{label}</p>
      <div className="mt-2 h-8">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id={`report-spark-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={`url(#report-spark-${label})`} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

function StatusPill({ status }) {
  const tones = {
    Success: "bg-emerald-50 text-emerald-600",
    Pending: "bg-amber-50 text-amber-600",
    Failed: "bg-rose-50 text-rose-600",
  };
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[status]}`}>{status}</span>;
}

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const Reports = () => {
  const [range, setRange] = useState("Weekly");
  const data = useDashboardData();
  const { overview, stats, series, revenueByRange, sources: revenueCategory, growth: userAcquisition } = data;
  const { users, rjs, revenue, payouts } = overview;
  const card = ([label, value, icon, tint, color]) => ({ label, value, icon, tint, color, delta: "", up: true, spark: [] });
  const statsRow1 = [
    ["Total Revenue", money(stats.totalRevenue), DollarSign, "bg-indigo-50 text-indigo-600", "#4f46e5"],
    ["Active Users", count(users?.active), Users, "bg-violet-50 text-violet-600", "#7c3aed"],
    ["Live RJs", count(rjs?.online), Radio, "bg-amber-50 text-amber-600", "#d97706"],
    ["New Signups (7d)", count(users?.newThisWeek), Users, "bg-rose-50 text-rose-600", "#e11d48"],
  ].map(card);
  const statsRow2 = [
    ["Successful Payments", count(stats.successCount), Wallet, "bg-blue-50 text-blue-600", "#2563eb"],
    ["Total Payouts", money(payouts?.paidAllTime?.amount), TrendingUp, "bg-emerald-50 text-emerald-600", "#059669"],
    ["Open Withdrawals", count(payouts?.open?.count), Wallet, "bg-orange-50 text-orange-600", "#ea580c"],
    ["Refunded Payments", count(stats.refundedCount), Percent, "bg-rose-50 text-rose-600", "#e11d48"],
  ].map(card);
  const paid = payouts?.paidAllTime?.amount;
  const open = payouts?.open?.amount;
  const share = (v) => (paid + open ? Math.round((v / (paid + open)) * 100) : 0);
  const financialReport = [
    { label: "Paid to RJs", value: money(paid), percent: share(paid), color: "#4f46e5" },
    { label: "Awaiting payout", value: money(open), percent: share(open), color: "#fbbf24" },
    { label: "Revenue this month", value: money(revenue?.thisMonth?.amount), percent: revenue ? 100 : 0, color: "#818cf8" },
  ];
  const topRJs = data.topRJs.map((r) => ({
    name: r.name || "RJ",
    id: r.displayCode || r.rjId,
    revenue: r.coinsEarned === undefined ? "—" : `${count(r.coinsEarned)} coins`,
    rating: r.avgRating ?? "—",
    percent: Math.round((r.completedCalls / Math.max(1, ...data.topRJs.map((x) => x.completedCalls))) * 100),
  }));
  const withdrawals = data.withdrawals.map((w) => ({ name: w.rj?.fullName || "RJ", amount: money(w.amount), status: "Pending" }));
  const transactionLog = data.payments.map((p) => ({
    id: p.displayCode || p.id,
    amount: money(p.totalAmount),
    date: new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
  }));
  const newUsers = series.reduce((sum, r) => sum + r.newUsers, 0);

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reports &amp; Analytics</h1>
          <p className="mt-1 text-sm text-gray-400">
            Financial overview for revenue, coins, wallets, and business health.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button data-unwired className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            Last 30 Days <ChevronDown className="h-4 w-4" />
          </button>
          <button data-unwired className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <FileText className="h-4 w-4" /> Docs
          </button>
          <button data-unwired className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <Upload className="h-4 w-4" /> Import
          </button>
          <button data-unwired className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm">
            <Download className="h-4 w-4" /> Export
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statsRow1.map((s) => <StatCard key={s.label} {...s} />)}
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statsRow2.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Revenue Report + Revenue by Category */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Revenue Report</h3>
            <div className="flex rounded-full bg-gray-50 p-1 text-xs font-medium">
              {Object.keys(revenueByRange).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`rounded-full px-3 py-1 transition ${
                    range === r ? "bg-indigo-600 text-white" : "text-gray-500"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByRange[range]}>
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  interval={range === "Monthly" ? 0 : 0}
                />
                <Tooltip
                  cursor={{ fill: "#f3f4f6" }}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb", fontSize: 12 }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#c7d2fe" barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="mb-3 font-semibold text-gray-800">Revenue by Category</h3>
          <div className="relative h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={revenueCategory} dataKey="value" innerRadius={48} outerRadius={68} paddingAngle={3}>
                  {revenueCategory.map((e) => <Cell key={e.name} fill={e.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-lg font-bold text-gray-800">{revenueCategory.length ? "100%" : "—"}</p>
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            {revenueCategory.map((c) => (
              <div key={c.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-gray-500">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                  {c.name}
                </span>
                <span className="font-medium text-gray-700">{c.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Financial Report + User Acquisition */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold text-gray-800">Financial Report</h3>
          <div className="space-y-4">
            {financialReport.map((f) => (
              <div key={f.label}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="text-gray-500">{f.label}</span>
                  <span className="font-semibold text-gray-700">{f.value}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-gray-100">
                  <div className="h-2 rounded-full" style={{ width: `${f.percent}%`, backgroundColor: f.color }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="mb-1 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">User Acquisition</h3>
            <button data-unwired className="text-xs font-medium text-indigo-600">View All</button>
          </div>
          <p className="mb-3 text-2xl font-bold text-gray-800">{count(newUsers)}</p>
          <div className="h-24">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userAcquisition}>
                <Line type="monotone" dataKey="v" stroke="#4f46e5" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Top Performing RJs + Fugent Center */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Top Performing RJs</h3>
            <button data-unwired className="text-xs font-medium text-indigo-600">View All</button>
          </div>
          <DataTable
            columns={topRJColumns}
            data={topRJs}
            rowKey="id"
            stickyHeader={false}
            className="border-0 shadow-none"
          />
        </Card>

        <Card className="!bg-gradient-to-br !from-indigo-600 !to-violet-600 !border-0 text-white">
          <Sparkles className="h-6 w-6 text-indigo-200" />
          <h3 className="mt-3 font-semibold">Fugent Center</h3>
          <p className="mt-1 text-sm text-indigo-100">
            Unlimited generated benefits with the Fugent center.
          </p>
          <div className="mt-4 space-y-2">
            {["Monthly Revenue", "Transaction History", "RJ Performance"].map((label) => (
              <div key={label} className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm">
                <TrendingUp className="h-4 w-4 text-indigo-200" /> {label}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* AI Business Insights + Demographic Reach */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <Card>
          <h3 className="mb-4 font-semibold text-gray-800">AI Business Insights</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {insights.map(({ label, tone, icon: Icon, text }) => (
              <div key={label} className="rounded-xl border border-gray-100 p-3">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium ${tone}`}>
                  <Icon className="h-3.5 w-3.5" /> {label}
                </span>
                <p className="mt-2 text-sm text-gray-500">{text}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="mb-3 font-semibold text-gray-800">Demographic Reach</h3>
          <div className="flex h-32 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 to-slate-100">
            <span className="text-xs font-medium text-indigo-400">India — reach map</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-gray-400">Delhi NCR</span>
            <span className="font-semibold text-gray-700">—</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-sm">
            <span className="text-gray-400">Total Reach</span>
            <span className="font-semibold text-gray-700">—</span>
          </div>
        </Card>
      </div>

      {/* Recent Withdrawals + Transaction Log */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 font-semibold text-gray-800">Recent Withdrawals</h3>
          <DataTable
            columns={withdrawalColumns}
            data={withdrawals}
            rowKey="name"
            stickyHeader={false}
            hideHeader
            className="border-0 shadow-none"
          />
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Transaction Log</h3>
            <ChevronDown className="h-4 w-4 text-gray-400" />
          </div>
          <DataTable
            columns={transactionLogColumns}
            data={transactionLog}
            rowKey="id"
            stickyHeader={false}
            hideHeader
            className="border-0 shadow-none"
          />
        </Card>
      </div>
    </div>
  );
};

export default Reports;