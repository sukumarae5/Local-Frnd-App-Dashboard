import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getAllPages, getPaymentDashboard } from "../../api/ReportApi";
import {
  ChevronRight, Calendar, SlidersHorizontal, Download, Printer, RotateCw,
  Wallet, Coins, Phone, Video, Tag, CalendarRange, TrendingUp, Sparkles,
} from 'lucide-react';
import DataTable from '../../components/table/DataTable';
import TablePagination from '../../components/table/TablePagination';

/* ------------------------------------------------------------------ */
/*  Small self-contained building blocks                               */
/* ------------------------------------------------------------------ */

function Card({ className = '', children }) {
  return (
    <div className={`rounded-xl border border-gray-200 bg-white ${className}`}>
      {children}
    </div>
  );
}

function Sparkline({ points, color }) {
  const w = 120;
  const h = 36;
  const step = w / (points.length - 1);
  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${(i * step).toFixed(1)} ${(h - (p / 100) * h).toFixed(1)}`)
    .join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 h-9 w-full" preserveAspectRatio="none">
      <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconBox({ icon, tone }) {
  const tones = {
    indigo: 'bg-indigo-50 text-indigo-500',
    amber: 'bg-amber-50 text-amber-600',
    violet: 'bg-violet-50 text-violet-500',
    blue: 'bg-blue-50 text-blue-500',
  };
  return (
    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}>
      {icon}
    </div>
  );
}

function StatCard({ icon, iconTone, delta, deltaTone = 'positive', deltaLabel, label, value, sparkColor, sparkPoints }) {
  const deltaClass =
    deltaTone === 'positive' ? 'text-indigo-600' : deltaTone === 'negative' ? 'text-red-500' : 'text-indigo-600';
  return (
    <Card className="px-4 py-3.5">
      <div className="flex items-start justify-between">
        <IconBox icon={icon} tone={iconTone} />
        <div className="text-right">
          <p className={`text-sm font-semibold ${deltaClass}`}>{delta}</p>
          {deltaLabel && <p className="text-[9px] font-medium tracking-wide text-gray-400">{deltaLabel}</p>}
        </div>
      </div>
      <p className="mt-2.5 text-xs text-gray-400">{label}</p>
      <p className="text-base font-semibold text-gray-900">{value}</p>
      {sparkPoints && <Sparkline points={sparkPoints} color={sparkColor} />}
    </Card>
  );
}

function FinRow({ label, value, tone = 'dark' }) {
  const toneClass = tone === 'red' ? 'text-red-500' : tone === 'indigo' ? 'text-indigo-600' : 'text-gray-800';
  return (
    <div className="flex-1 px-4 py-3 text-center">
      <p className="text-[9px] font-semibold tracking-wide text-gray-400">{label}</p>
      <p className={`mt-0.5 text-sm font-bold ${toneClass}`}>{value}</p>
    </div>
  );
}

function TrendBar({ month, back, front, dark }) {
  return (
    <div className="flex flex-1 flex-col items-center">
      <div className="relative h-40 w-8">
        <div className="absolute bottom-0 left-0 right-0 rounded-t-md bg-gray-100" style={{ height: `${back}%` }} />
        <div
          className={`absolute bottom-0 left-0 right-0 rounded-t-md ${dark ? 'bg-indigo-600' : 'bg-indigo-300'}`}
          style={{ height: `${front}%` }}
        />
      </div>
      <p className="mt-2 text-[10px] font-medium tracking-wide text-gray-400">{month}</p>
    </div>
  );
}

function RingStat({ percent, color, label, sub }) {
  const radius = 15;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent / 100);
  return (
    <div className="flex items-center gap-3">
      <svg width="36" height="36" viewBox="0 0 36 36" className="shrink-0">
        <circle cx="18" cy="18" r={radius} fill="none" stroke="#EEF0F5" strokeWidth="4" />
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 18 18)"
        />
        <text x="18" y="21.5" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={color}>
          {percent}%
        </text>
      </svg>
      <div>
        <p className="text-sm font-semibold text-gray-800">{label}</p>
        <p className="text-[9px] font-medium tracking-wide text-gray-400">{sub}</p>
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const tones = {
    SUCCESSFUL: 'bg-emerald-50 text-emerald-600',
    PENDING: 'bg-amber-50 text-amber-600',
    FAILED: 'bg-red-50 text-red-500',
    REFUNDED: 'bg-blue-50 text-blue-500',
  };
  return (
    <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${tones[status]}`}>
      {status}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */




const ledgerColumns = [
  {
    key: 'invoice',
    label: 'Invoice #',
    width: '90px',
    render: (row) => <span className="font-medium text-indigo-600">{row.invoice}</span>,
  },
  {
    key: 'user',
    label: 'User',
    width: '1.1fr',
    render: (row) => (
      <div className="flex items-center gap-2">
        <span className="h-6 w-6 shrink-0 rounded-full bg-indigo-100" />
        <span className="text-gray-700">{row.user}</span>
      </div>
    ),
  },
  { key: 'source', label: 'Revenue Source', width: '1.2fr', render: (row) => <span className="text-gray-600">{row.source}</span> },
  { key: 'amount', label: 'Amount', width: '80px', render: (row) => <span className="font-semibold text-gray-800">{row.amount}</span> },
  { key: 'commission', label: 'Commission', width: '90px', render: (row) => <span className="text-gray-500">{row.commission}</span> },
  { key: 'tax', label: 'Tax', width: '70px', render: (row) => <span className="text-gray-500">{row.tax}</span> },
  { key: 'status', label: 'Status', width: '100px', render: (row) => <StatusPill status={row.status} /> },
  {
    key: 'date',
    label: 'Date',
    width: '90px',
    render: (row) => (
      <div className="text-xs text-gray-400">
        <p>{row.date}</p>
        <p>{row.time}</p>
      </div>
    ),
  },
];


/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function RevenueReports() {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState({});

  useEffect(() => {
    Promise.all([getAllPages("payments", "payments"), getPaymentDashboard()])
      .then(([list, dashboard]) => { setPayments(list); setStats(dashboard.stats); })
      .catch((e) => toast.error(e.response?.data?.message || e.message));
  }, []);

  const rupees = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;
  const paid = payments.filter((p) => p.status === "success");
  const sum = (list, key = "totalAmount") => list.reduce((t, p) => t + Number(p[key] || 0), 0);
  const label = (v) => (v || "other").replace(/_/g, " ");
  const thisYear = paid.filter((p) => new Date(p.initiatedAt).getFullYear() === new Date().getFullYear());

  const finRows = [
    { label: "NET REVENUE (BEFORE GST)", value: rupees(sum(paid, "baseAmount")) },
    { label: "TAXES (GST)", value: rupees(sum(paid, "gstAmount")), tone: "red" },
    { label: "YEAR TO DATE", value: rupees(sum(thisYear)) },
  ];
  // last 6 months: bar = successful revenue as % of the best month
  const months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(new Date().getFullYear(), new Date().getMonth() - (5 - i), 1);
    const own = paid.filter((p) => new Date(p.initiatedAt).toISOString().slice(0, 7) === new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 7));
    return { month: date.toLocaleString("en-IN", { month: "short" }).toUpperCase(), total: sum(own), net: sum(own, "baseAmount") };
  });
  const best = Math.max(1, ...months.map((m) => m.total));
  const trendMonths = months.map((m) => ({ month: m.month, back: (m.total / best) * 100, front: (m.net / best) * 100 }));
  const colors = ["#4F46E5", "#8B5CF6", "#F59E0B", "#10B981", "#94A3B8"];
  const distribution = [...new Set(paid.map((p) => p.type))].map((type, i) => ({
    label: label(type), color: colors[i % colors.length], sub: "",
    percent: Math.round((sum(paid.filter((p) => p.type === type)) / (sum(paid) || 1)) * 100),
  }));
  const ledgerRows = payments.slice(0, 10).map((p) => ({
    id: p.id, invoice: p.displayCode, user: p.user?.fullName || "-", source: label(p.type),
    amount: rupees(p.totalAmount), commission: "—", tax: rupees(p.gstAmount), status: p.status.toUpperCase(),
    date: new Date(p.initiatedAt).toLocaleDateString("en-IN"), time: new Date(p.initiatedAt).toLocaleTimeString("en-IN"),
  }));

  const [page, setPage] = useState(1);

  return (
    <div className="min-h-screen bg-[#F7F7FB] px-6 py-5 font-sans text-gray-900">
      {/* Top bar */}
      <div className="mb-5 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <span>Dashboard</span>
            <ChevronRight className="h-3 w-3" />
            <span>Reports</span>
            <ChevronRight className="h-3 w-3" />
            <span className="font-medium text-indigo-600">Revenue Reports</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-indigo-600">Revenue Reports</h1>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            <button data-unwired type="button" className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50">
              <Calendar className="h-3.5 w-3.5" />
              Oct 01, 2023 - Oct 31, 2023
            </button>
            <button data-unwired type="button" className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Advanced Filters
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <button data-unwired type="button" className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50" aria-label="Download">
              <Download className="h-3.5 w-3.5" />
            </button>
            <button data-unwired type="button" className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50" aria-label="Print">
              <Printer className="h-3.5 w-3.5" />
            </button>
            <button data-unwired type="button" className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50" aria-label="Refresh">
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Stat cards row 1 */}
      <div className="mb-4 grid grid-cols-4 gap-4">
        <StatCard
          icon={<Wallet className="h-4 w-4" />} iconTone="indigo"
          deltaLabel="VS LAST MONTH"
          label="Total Gross Revenue" value={rupees(stats.totalRevenue)}
          sparkColor="#6366F1" sparkPoints={[55, 30, 70, 45, 60, 20, 35]}
        />
        <StatCard
          icon={<Coins className="h-4 w-4" />} iconTone="amber"
          deltaLabel="GROWTH"
          label="Coin Purchases" value={"—"}
          sparkColor="#C2751C" sparkPoints={[20, 30, 55, 70, 60, 55, 65]}
        />
        <StatCard
          icon={<Phone className="h-4 w-4" />} iconTone="violet"
          deltaLabel="GROWTH"
          label="Voice Calls" value={"—"}
          sparkColor="#8B5CF6" sparkPoints={[30, 35, 45, 55, 65, 70, 68]}
        />
        <StatCard
          icon={<Video className="h-4 w-4" />} iconTone="indigo"
          deltaLabel="PEAK"
          label="Video Calls" value={"—"}
          sparkColor="#6366F1" sparkPoints={[40, 60, 35, 55, 30, 65, 45]}
        />
      </div>

      {/* Stat cards row 2 */}
      <div className="mb-4 grid grid-cols-4 gap-4">
        <StatCard icon={<Tag className="h-4 w-4" />} iconTone="indigo" label="Subscriptions" value={"—"} />
        <StatCard icon={<Calendar className="h-4 w-4" />} iconTone="blue" deltaTone="negative" label="Today's Revenue" value={rupees(stats.todayRevenue)} />
        <StatCard icon={<CalendarRange className="h-4 w-4" />} iconTone="blue" label="Year-to-Date" value={rupees(sum(thisYear))} />
        <StatCard icon={<TrendingUp className="h-4 w-4" />} iconTone="indigo" label="Avg. Profit Margin" value="32.4%" />
      </div>

      {/* Financial breakdown strip */}
      <Card className="mb-5 flex divide-x divide-gray-100">
        {finRows.map((r) => <FinRow key={r.label} {...r} />)}
      </Card>

      {/* Trend + Distribution */}
      <div className="mb-5 grid grid-cols-3 gap-5">
        <Card className="col-span-2 px-5 pt-4 pb-5">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Revenue Growth Trend</h3>
              <p className="text-xs text-gray-400">Monthly revenue comparison for the current fiscal year</p>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600">
              Monthly ▾
            </span>
          </div>
          <div className="mt-5 flex items-end gap-3">
            {trendMonths.map((m) => <TrendBar key={m.month} {...m} />)}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="px-5 py-4">
            <h3 className="mb-3 text-sm font-semibold text-gray-800">Revenue Distribution</h3>
            <div className="space-y-3.5">
              {distribution.map((d) => <RingStat key={d.label} {...d} />)}
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-indigo-600 to-indigo-500 px-5 py-4 text-white">
            <div className="flex items-center justify-between">
              <Sparkles className="h-4 w-4 text-white/80" />
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold tracking-wide">
                AI FORECAST
              </span>
            </div>
            <p className="mt-3 text-xs text-indigo-100">Next 30 Days Estimate</p>
            <p className="text-xl font-bold">₹5,24,00,000</p>
            <p className="mt-2 text-xs leading-relaxed text-indigo-100">
              Projected 12% increase based on recent engagement trends and
              weekend activity peaks.
            </p>
          </Card>
        </div>
      </div>

      {/* Recent Transaction Ledger */}
      <Card className="px-5 py-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">Recent Transaction Ledger</h3>
          <div className="flex items-center gap-2">
            <button data-unwired type="button" className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50">
              Download CSV
            </button>
            <button data-unwired type="button" className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">
              View All
            </button>
          </div>
        </div>

        <DataTable
          columns={ledgerColumns}
          data={ledgerRows}
          rowKey="id"
          bordered={false}
          stickyHeader={false}
          className="mt-2"
        />

        <TablePagination
          compact
          showPageNumbers
          page={page}
          pageSize={10}
          totalItems={1245}
          itemLabel="transactions"
          onPageChange={setPage}
        />
      </Card>
    </div>
  );
}