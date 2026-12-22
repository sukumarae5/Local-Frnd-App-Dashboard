import React, { useMemo, useState } from "react";
import {
  RotateCw, FileBarChart2, ChevronRight, SlidersHorizontal, ChevronDown,
  FileText, ArrowUpCircle, ArrowDownCircle, PhoneCall, Gift, ChevronLeft,
} from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";
import DataTable from "../../components/table/DataTable";
import TransactionDetailModal from "./TransactionDetailModal";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to transactions.service.js        */
/* ------------------------------------------------------------------ */

const flowCards = [
  { label: "Total Transactions", value: "142,850", badge: "+9%", badgeTone: "text-emerald-600",
    icon: FileText, iconBg: "bg-indigo-50", iconColor: "text-indigo-600", barColor: "bg-indigo-500" },
  { label: "Coin Credits", value: "850.4K", badge: "+6.2%", badgeTone: "text-emerald-600",
    icon: ArrowUpCircle, iconBg: "bg-emerald-50", iconColor: "text-emerald-600", barColor: "bg-emerald-500" },
  { label: "Coin Debits", value: "422.1K", badge: "-8.6%", badgeTone: "text-rose-600",
    icon: ArrowDownCircle, iconBg: "bg-rose-50", iconColor: "text-rose-500", barColor: "bg-rose-500" },
  { label: "Coins in Calls", value: "290.5K", badge: "+9%", badgeTone: "text-emerald-600",
    icon: PhoneCall, iconBg: "bg-violet-50", iconColor: "text-violet-600", barColor: "bg-violet-500" },
  { label: "Bonus Coins", value: "45,210", badge: "FLAT", badgeTone: "text-gray-400",
    icon: Gift, iconBg: "bg-amber-50", iconColor: "text-amber-600", barColor: "bg-amber-400" },
];

const summaryCards = [
  { label: "Referral Coins", value: "12.4K" },
  { label: "Refunds", value: "1,240" },
  { label: "Wallet Adjustments", value: "342" },
  { label: "Total Circulating", value: "2.9M", highlighted: true },
  { label: "Success Rate", value: "99.8%", barColor: "bg-emerald-500", percent: 99.8 },
];

// In a real page this comes from transactions.service.js, already
// paginated server-side. Flat array here is a stand-in.
//
// The extra fields (internalId, category, device, timestamp) back the
// TransactionDetailModal detail view — once transactions.service.js
// returns these for real, nothing on the panel side needs to change.
const allTransactions = [
  {
    txnId: "CTX-100001", txnTone: "text-indigo-600", userName: "Rahul Kumar", avatar: "RK",
    userTag: "User ID: 88258", type: "Purchase", typeTone: "bg-blue-50 text-blue-600",
    amount: "+500", balance: "Bal: 1,500", status: "Successful", statusTone: "text-emerald-600",
    internalId: "a1-e498-cbef", category: "Purchase / Subscription", device: "iPhone 14 Pro (103.22.x.x)",
    timestamp: "2025-02-19 14:23:11",
  },
  {
    txnId: "CTX-100002", txnTone: "text-gray-700", userName: "Sneha J.", avatar: "SJ",
    userTag: "RJ ID: 44290", type: "Call Use", typeTone: "bg-rose-50 text-rose-600",
    amount: "-120", balance: "Bal: 890", status: "Successful", statusTone: "text-emerald-600",
    internalId: "b7-1120-daf2", category: "Call Usage", device: "Android (Chrome)",
    timestamp: "2025-02-19 13:58:02",
  },
  {
    txnId: "CTX-100003", txnTone: "text-gray-700", userName: "Priya Verma", avatar: "PV",
    userTag: "User ID: 33021", type: "Bonus", typeTone: "bg-amber-50 text-amber-600",
    amount: "+50", balance: "Bal: 1,550", status: "Pending", statusTone: "text-amber-600",
    internalId: "c3-9082-1af0", category: "Bonus Credit", device: "iOS App",
    timestamp: "2025-02-19 12:41:47",
  },
  {
    txnId: "CTX-100004", txnTone: "text-rose-600", userName: "Ankit M.", avatar: "AM",
    userTag: "User ID: 11203", type: "Refund", typeTone: "bg-rose-50 text-rose-600",
    amount: "-1,000", balance: "Bal: 0", status: "Failed", statusTone: "text-rose-600",
    internalId: "d9-7743-b011", category: "Refund", device: "Web (Firefox)",
    timestamp: "2025-02-19 11:05:33",
  },
];

const TOTAL_RECORDS = 142850;

// Daily transaction volume for the bottom-left chart — swap for the
// real series once transactions.service.js returns one.
const dailyVolume = [4, 5, 3, 6, 5, 8, 6, 5, 7, 4, 6, 5].map((v, i) => ({ i, v }));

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

function FilterSelect({ value }) {
  return (
    <button className="flex w-full items-center justify-between gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-500 shadow-sm">
      {value}
      <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
    </button>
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

const CoinTransactions = () => {
  const [search, setSearch] = useState("");
  const [selectedRows, setSelectedRows] = useState(["CTX-100001"]);
  const [page, setPage] = useState(1);
  const [activeTxn, setActiveTxn] = useState(null);

  const filteredTransactions = useMemo(() => {
    if (!search.trim()) return allTransactions;
    const q = search.toLowerCase();
    return allTransactions.filter((row) =>
      [row.txnId, row.userName].some((field) => field.toLowerCase().includes(q))
    );
  }, [search]);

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
          <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 shadow-sm">
            <RotateCw className="h-4 w-4" />
          </button>
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <FileBarChart2 className="h-4 w-4" /> Audit Report
          </button>
        </div>
      </div>

      {/* Flow cards */}
      <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {flowCards.map((c) => <FlowCard key={c.label} {...c} />)}
      </div>

      {/* Summary cards */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {summaryCards.map((c) => <SummaryCard key={c.label} {...c} />)}
      </div>

      {/* Main two-column layout — the left column (table + charts)
          resizes responsively based on whether the detail panel is
          shown, rather than the panel overlaying on top of it. */}
      <div className={`grid grid-cols-1 gap-4 ${activeTxn ? "xl:grid-cols-[1fr_300px]" : ""}`}>
        {/* Left column */}
        <div className="space-y-4">
          {/* Advanced filters */}
          <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <button className="flex items-center gap-1.5 text-sm font-medium text-gray-600">
              <SlidersHorizontal className="h-4 w-4" /> Advanced Filters
            </button>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="CTX-..."
                className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <FilterSelect value="All Types" />
              <FilterSelect value="Direction" />
              <FilterSelect value="Successful" />
              <FilterSelect value="User Wallet" />
              <button className="rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600">
                Apply Filters
              </button>
            </div>
          </div>

          {/* Table */}
          <DataTable
            columns={transactionColumns}
            data={filteredTransactions}
            rowKey="txnId"
            selectable
            selectedRows={selectedRows}
            onSelectRows={setSelectedRows}
            onRowClick={setActiveTxn}
            activeRowKey={activeTxn?.txnId}
            emptyMessage="No transactions found"
          />

          {/* Pagination — compact pill style to match the reference */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm sm:flex-row">
            <p className="text-xs text-gray-400">
              Showing 1 to 10 of {TOTAL_RECORDS.toLocaleString()} transactions
            </p>
            <div className="flex items-center gap-1.5">
              <button className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50">
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              {[1, 2, 3].map((p) => (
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
              <button className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50">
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
                  <BarChart data={dailyVolume} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                    <Bar dataKey="v" radius={[3, 3, 0, 0]} barSize={12}>
                      {dailyVolume.map((_, i) => (
                        <Cell key={i} fill={i === 5 ? "#4f46e5" : "#c7d2fe"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-gray-400">
                <span>1 Oct</span><span>15 Oct</span><span>30 Oct</span>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <h3 className="mb-2 text-sm font-semibold text-gray-800">Allocation Share</h3>
              <div className="relative h-28">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[{ name: "Credits", value: 68 }, { name: "Debits", value: 32 }]}
                      dataKey="value" innerRadius={36} outerRadius={50} paddingAngle={2}
                    >
                      <Cell fill="#4f46e5" />
                      <Cell fill="#e0e7ff" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <p className="text-base font-bold text-gray-800">68%</p>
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