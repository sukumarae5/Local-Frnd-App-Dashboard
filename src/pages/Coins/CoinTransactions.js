import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  RotateCw, FileBarChart2, ChevronRight, SlidersHorizontal, 
  FileText, ArrowUpCircle, ArrowDownCircle, PhoneCall, Gift, ChevronLeft,
} from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";
import DataTable from "../../components/table/DataTable";
import TransactionDetailModal from "./TransactionDetailModal";
/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to transactions.service.js        */
/* ------------------------------------------------------------------ */

const flowCards = [
  { label: "Total Transactions", stat: "total", badge: "", badgeTone: "text-emerald-600",
    icon: FileText, iconBg: "bg-indigo-50", iconColor: "text-indigo-600", barColor: "bg-indigo-500" },
  { label: "Coin Credits", stat: "credits", badge: "", badgeTone: "text-emerald-600",
    icon: ArrowUpCircle, iconBg: "bg-emerald-50", iconColor: "text-emerald-600", barColor: "bg-emerald-500" },
  { label: "Coin Debits", stat: "debits", badge: "", badgeTone: "text-rose-600",
    icon: ArrowDownCircle, iconBg: "bg-rose-50", iconColor: "text-rose-500", barColor: "bg-rose-500" },
  { label: "Coins in Calls", stat: "calls", badge: "", badgeTone: "text-emerald-600",
    icon: PhoneCall, iconBg: "bg-violet-50", iconColor: "text-violet-600", barColor: "bg-violet-500" },
  { label: "Bonus Coins", stat: "bonus", badge: "", badgeTone: "text-gray-400",
    icon: Gift, iconBg: "bg-amber-50", iconColor: "text-amber-600", barColor: "bg-amber-400" },
];

const summaryCards = [
  { label: "Referral Coins", stat: "referral" },
  { label: "Refunds", stat: "refunds" },
  { label: "Wallet Adjustments", stat: "adjustments" },
  { label: "Total Circulating", stat: "circulating", highlighted: true },
  { label: "Success Rate", stat: "successRate", barColor: "bg-emerald-500" },
];

// In a real page this comes from transactions.service.js, already
// paginated server-side. Flat array here is a stand-in.
//
// The extra fields (internalId, category, device, timestamp) back the
// TransactionDetailModal detail view — once transactions.service.js
// returns these for real, nothing on the panel side needs to change.
/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

function FlowCard({ label, value, badge, badgeTone, icon: Icon, iconBg, iconColor, barColor }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
      <div className="flex items-start justify-between">
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconBg}`}>
          <Icon className={`h-4 w-4 ${iconColor}`} />
        </div>
        <span className={`text-[11px] font-semibold ${badgeTone}`}>{badge}</span>
      </div>
      <p className="mt-2 text-xs text-gray-400">{label}</p>
      <p className="text-base font-bold text-gray-800">{value}</p>
      <div className={`mt-2 h-1 w-2/3 rounded-full ${barColor}`} />
    </div>
  );
}

function SummaryCard({ label, value, highlighted, barColor, percent }) {
  if (highlighted) {
    return (
      <div className="flex flex-col justify-between rounded-2xl bg-indigo-600 p-3 text-white shadow-sm">
        <p className="text-xs text-indigo-100">{label}</p>
        <p className="text-lg font-bold">{value}</p>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-lg font-bold text-gray-800">{value}</p>
      {barColor && (
        <div className="mt-2 h-1 w-full rounded-full bg-gray-100">
          <div className={`h-1 rounded-full ${barColor}`} style={{ width: `${percent}%` }} />
        </div>
      )}
    </div>
  );
}

function FilterSelect({ value, onChange, options }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-500 shadow-sm">
      {options.map(([v, label]) => (
        <option key={v} value={v}>{label}</option>
      ))}
    </select>
  );
}

// Column config for the Coin Transactions table.
const transactionColumns = [
  {
    key: "txnId",
    label: "TX ID",
    render: (row) => (
      <div>
        <p className={`font-semibold ${row.txnTone}`}>{row.txnId}</p>
      </div>
    ),
  },
  {
    key: "userName",
    label: "User/RJ",
    render: (row) => (
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
          {row.avatar}
        </span>
        <div>
          <p className="font-medium text-gray-700">{row.userName}</p>
          <p className="text-xs text-gray-400">{row.userTag}</p>
        </div>
      </div>
    ),
  },
  {
    key: "type",
    label: "Type",
    render: (row) => (
      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${row.typeTone}`}>{row.type}</span>
    ),
  },
  {
    key: "amount",
    label: "Amount",
    render: (row) => (
      <div>
        <p className={`font-semibold ${row.amount.startsWith("+") ? "text-emerald-600" : "text-rose-600"}`}>
          {row.amount} Coins
        </p>
        <p className="text-xs text-gray-400">{row.balance}</p>
      </div>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => <span className={`text-xs font-semibold ${row.statusTone}`}>{row.status}</span>,
  },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const titleCase = (v) => v.charAt(0).toUpperCase() + v.slice(1);
const STATUS_TONE = { completed: "text-emerald-600", pending: "text-amber-600", failed: "text-rose-600", reversed: "text-gray-500" };

const toRow = (t) => {
  const debit = t.type === "debit";
  const name = t.user?.fullName || "Unknown user";
  return {
    txnId: `TXN-${t.id}`,
    txnTone: "text-gray-700",
    userName: name,
    avatar: name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
    userTag: t.user?.displayCode || "",
    type: titleCase(t.type),
    typeTone: debit ? "bg-rose-50 text-rose-600" : "bg-blue-50 text-blue-600",
    amount: `${debit ? "-" : "+"}${Math.abs(Number(t.coins)).toLocaleString()}`,
    balance: t.amount ? `Value: ${t.amount}` : "",
    status: titleCase(t.status),
    statusTone: STATUS_TONE[t.status],
    internalId: t.publicId,
    category: t.description || titleCase(t.type),
    device: "Not recorded",
    timestamp: new Date(t.createdAt).toLocaleString(),
  };
};

const CoinTransactions = () => {
  const empty = { search: "", type: "", direction: "", status: "", dateFrom: "", dateTo: "" };
  const [draft, setDraft] = useState(empty);
  const [applied, setApplied] = useState({});
  const [selectedRows, setSelectedRows] = useState([]);
  const [page, setPage] = useState(1);
  const [activeTxn, setActiveTxn] = useState(null);
  const [data, setData] = useState({ transactions: [], pagination: { total: 0, totalPages: 0 }, stats: {} });
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (key) => (value) => setDraft((d) => ({ ...d, [key]: value }));

  useEffect(() => {
    let live = true;
    setLoading(true);
    setError("");
    setActiveTxn(null);
    axios
      .get(`${process.env.REACT_APP_API}/api/wallet/transactions`, { params: { page, limit: 10, ...applied } })
      .then((res) => live && setData(res.data.data))
      .catch((err) => live && setError(err.response?.data?.message || "Unable to load transactions"))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [page, applied, refreshKey]);

  const applyFilters = () => {
    const next = Object.fromEntries(Object.entries(draft).filter(([, v]) => v.trim()));
    if (next.dateFrom) next.dateFrom = new Date(`${next.dateFrom}T00:00:00`).toISOString();
    if (next.dateTo) next.dateTo = new Date(`${next.dateTo}T23:59:59`).toISOString();
    setPage(1);
    setApplied(next);
  };

  const rows = data.transactions.map(toRow);
  const { stats } = data;
  const { total, totalPages } = data.pagination;
  const show = (key) => (stats[key] === undefined ? "—" : key === "successRate" ? `${stats[key]}%` : stats[key].toLocaleString());
  const volume = (stats.daily || []).map((d, i) => ({ i, v: d.count }));
  const flow = (stats.credits || 0) + (stats.debits || 0);
  const creditShare = flow ? Math.round((stats.credits / flow) * 100) : 0;
  const firstPage = Math.max(1, Math.min(page - 1, totalPages - 2));
  const pages = [0, 1, 2].map((n) => firstPage + n).filter((p) => p <= Math.max(totalPages, 1));
  const dayLabel = (n) => (stats.daily?.[n] ? new Date(`${stats.daily[n].date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "");

  return (
    <div className="min-h-screen bg-[#f6f5fb] p-6">
      {/* Breadcrumb + header */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-gray-400">
            Dashboard <ChevronRight className="h-3 w-3" /> Coins <ChevronRight className="h-3 w-3" />
            <span className="text-indigo-600">Coin Transactions</span>
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-800">Coin Transactions</h1>
          <p className="mt-1 max-w-lg text-sm text-gray-400">
            Track and audit every coin credit, debit, transfer, refund, and wallet activity across
            the platform.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setRefreshKey((k) => k + 1)} title="Refresh" className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 shadow-sm">
            <RotateCw className="h-4 w-4" />
          </button>
          <button data-unwired className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <FileBarChart2 className="h-4 w-4" /> Audit Report
          </button>
        </div>
      </div>

      {/* Flow cards */}
      <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {flowCards.map((c) => <FlowCard key={c.label} {...c} value={show(c.stat)} />)}
      </div>

      {/* Summary cards */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {summaryCards.map((c) => <SummaryCard {...c} key={c.label} value={show(c.stat)} percent={stats.successRate || 0} />)}
      </div>

      {/* Main two-column layout — the left column (table + charts)
          resizes responsively based on whether the detail panel is
          shown, rather than the panel overlaying on top of it. */}
      <div className={`grid grid-cols-1 gap-4 ${activeTxn ? "xl:grid-cols-[1fr_300px]" : ""}`}>
        {/* Left column */}
        <div className="space-y-4">
          {/* Advanced filters */}
          <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <button data-unwired className="flex items-center gap-1.5 text-sm font-medium text-gray-600">
              <SlidersHorizontal className="h-4 w-4" /> Advanced Filters
            </button>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              <input
                  value={draft.search}
                  onChange={(e) => set("search")(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && applyFilters()}
                  placeholder="Name, mobile or TXN-..."
                  className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
                <FilterSelect value={draft.type} onChange={set("type")} options={[["", "All Types"], ["recharge", "Recharge"], ["credit", "Credit"], ["debit", "Debit"], ["bonus", "Bonus"], ["refund", "Refund"]]} />
                <FilterSelect value={draft.direction} onChange={set("direction")} options={[["", "Direction"], ["credit", "Money in"], ["debit", "Money out"]]} />
                <FilterSelect value={draft.status} onChange={set("status")} options={[["", "All Statuses"], ["completed", "Successful"], ["pending", "Pending"], ["failed", "Failed"], ["reversed", "Reversed"]]} />
                {["dateFrom", "dateTo"].map((key) => (
                  <input key={key} type="date" aria-label={key} value={draft[key]} onChange={(e) => set(key)(e.target.value)} className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-500" />
                ))}
                <button onClick={applyFilters} className="rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600">
                  Apply Filters
                </button>
            </div>
          </div>

          {/* Table */}
          <DataTable
            columns={transactionColumns}
            data={rows}
            rowKey="txnId"
            selectable
            selectedRows={selectedRows}
            onSelectRows={setSelectedRows}
            onRowClick={setActiveTxn}
            activeRowKey={activeTxn?.txnId}
            emptyMessage={loading ? "Loading..." : error || "No transactions found"}
          />

          {/* Pagination — compact pill style to match the reference */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm sm:flex-row">
            <p className="text-xs text-gray-400">
              Showing {total ? (page - 1) * 10 + 1 : 0} to {Math.min(page * 10, total)} of {total.toLocaleString()} transactions
            </p>
            <div className="flex items-center gap-1.5">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50">
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              {pages.map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-medium ${
                    page === p ? "bg-indigo-600 text-white" : "text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50">
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Volume + allocation charts */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-800">Daily Transactions Volume</h3>
              <p className="mb-2 text-xs text-gray-400">Last 30 days activity log</p>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={volume} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                    <Bar dataKey="v" radius={[3, 3, 0, 0]} barSize={12}>
                      {volume.map((_, i) => (
                        <Cell key={i} fill={i === 29 ? "#4f46e5" : "#c7d2fe"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-gray-400">
                <span>{dayLabel(0)}</span><span>{dayLabel(14)}</span><span>{dayLabel(29)}</span>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <h3 className="mb-2 text-sm font-semibold text-gray-800">Allocation Share</h3>
              <div className="relative h-28">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[{ name: "Credits", value: creditShare }, { name: "Debits", value: flow ? 100 - creditShare : 0 }]}
                      dataKey="value" innerRadius={36} outerRadius={50} paddingAngle={2}
                    >
                      <Cell fill="#4f46e5" />
                      <Cell fill="#e0e7ff" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <p className="text-base font-bold text-gray-800">{creditShare}%</p>
                </div>
              </div>
              <div className="mt-2 flex justify-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-600" /> Credits
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-100" /> Debits
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right column — transaction detail panel, only takes up space
            when a transaction is selected */}
        {activeTxn && (
          <div className="xl:sticky xl:top-6 xl:h-fit">
            <TransactionDetailModal txn={activeTxn} onClose={() => setActiveTxn(null)} />
          </div>
        )}
      </div>
    </div>
  );
};

export default CoinTransactions;