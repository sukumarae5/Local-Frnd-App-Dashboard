import React, { useMemo, useState } from "react";
import {
  Filter, Upload, RotateCw, ChevronRight, Search, ChevronDown, Calendar,
  ShoppingCart, CheckCircle2, Clock, XCircle, IndianRupee, CalendarDays,
  Coins, Wallet,
} from "lucide-react";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to coinPurchases.service.js       */
/* ------------------------------------------------------------------ */

const transactionCards = [
  { label: "Total Purchases", value: "12,842", note: "↗ +14.2%", noteTone: "text-emerald-600",
    icon: ShoppingCart, iconBg: "bg-violet-50", iconColor: "text-violet-600" },
  { label: "Successful", value: "11,402", note: "↑ 88.8% Rate", noteTone: "text-emerald-600",
    icon: CheckCircle2, iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
  { label: "Pending", value: "432", note: "3.3% Total", noteTone: "text-gray-400",
    icon: Clock, iconBg: "bg-amber-50", iconColor: "text-amber-500" },
  { label: "Failed", value: "184", note: "1.4% Total", noteTone: "text-gray-400",
    icon: XCircle, iconBg: "bg-rose-50", iconColor: "text-rose-500" },
];

const revenueCards = [
  { label: "Revenue Today", value: "₹42,390", note: "↗ +8% vs yesterday", noteTone: "text-emerald-600",
    icon: IndianRupee, iconBg: "bg-indigo-600", iconColor: "text-white" },
  { label: "Revenue Month", value: "₹1.2M", note: "↗ Target: 92%", noteTone: "text-emerald-600",
    icon: CalendarDays, iconBg: "bg-indigo-50", iconColor: "text-indigo-600" },
  { label: "Coins Sold", value: "1.45M", note: "60% Bonus coins", noteTone: "text-gray-400",
    icon: Coins, iconBg: "bg-indigo-50", iconColor: "text-indigo-600" },
  { label: "Avg Purchase Value", value: "₹231", note: "+4.5% this month", noteTone: "text-emerald-600",
    icon: Wallet, iconBg: "bg-indigo-50", iconColor: "text-indigo-600" },
];

// In a real page this comes from coinPurchases.service.js, already
// paginated server-side. Flat array here is a stand-in.
const allTransactions = [
  {
    txnId: "TXN-202600001", name: "Rahul Sharma", avatar: "RS", phone: "+91 98765 43210",
    pkg: "Premium Pack", coins: 500, bonus: 50, amount: "₹499.00",
    method: "PhonePe", methodTone: "bg-violet-600", status: "Success", statusTone: "bg-emerald-50 text-emerald-600",
  },
  {
    txnId: "TXN-202600002", name: "Priya Patel", avatar: "PP", phone: "+91 87654 32109",
    pkg: "Starter Kit", coins: 100, bonus: 0, amount: "₹99.00",
    method: "HDFC Card", methodTone: "bg-blue-700", status: "Pending", statusTone: "bg-amber-50 text-amber-600",
  },
];

const TOTAL_RECORDS = 12842;

/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

function StatCard({ label, value, note, noteTone, icon: Icon, iconBg, iconColor }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</p>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
          <Icon className={`h-4.5 w-4.5 ${iconColor}`} />
        </div>
      </div>
      <p className="mt-2 text-xl font-bold text-gray-800">{value}</p>
      <p className={`mt-2 text-xs font-medium ${noteTone}`}>{note}</p>
    </div>
  );
}

function FilterSelect({ value, icon: Icon }) {
  return (
    <button className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 shadow-sm">
      {Icon && <Icon className="h-3.5 w-3.5 text-gray-400" />}
      {value}
      <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
    </button>
  );
}

// Column config for the Coin Purchases table.
const transactionColumns = [
  { key: "txnId", label: "Transaction ID", render: (row) => <span className="font-medium text-gray-700">{row.txnId}</span> },
  {
    key: "name",
    label: "User Profile",
    render: (row) => (
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
          {row.avatar}
        </span>
        <div>
          <p className="font-semibold text-gray-700">{row.name}</p>
          <p className="text-xs text-gray-400">{row.phone}</p>
        </div>
      </div>
    ),
  },
  { key: "pkg", label: "Package", render: (row) => <span className="text-gray-600">{row.pkg}</span> },
  {
    key: "coins",
    label: "Coins",
    render: (row) => (
      <span className="text-gray-700">
        {row.coins} {row.bonus > 0 && <span className="text-indigo-500">+{row.bonus}</span>}
      </span>
    ),
  },
  { key: "amount", label: "Amount", render: (row) => <span className="font-semibold text-gray-800">{row.amount}</span> },
  {
    key: "method",
    label: "Method",
    render: (row) => (
      <span className="flex items-center gap-1.5 text-gray-600">
        <span className={`h-2.5 w-2.5 rounded-sm ${row.methodTone}`} /> {row.method}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${row.statusTone}`}>
        {row.status.toUpperCase()}
      </span>
    ),
  },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const CoinPurchaseHistory = () => {
  const [search, setSearch] = useState("");
  const [selectedRows, setSelectedRows] = useState(["TXN-202600001"]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredTransactions = useMemo(() => {
    if (!search.trim()) return allTransactions;
    const q = search.toLowerCase();
    return allTransactions.filter((row) =>
      [row.txnId, row.phone].some((field) => field.toLowerCase().includes(q))
    );
  }, [search]);

  const paginatedTransactions = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredTransactions.slice(start, start + pageSize);
  }, [filteredTransactions, page, pageSize]);

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* Breadcrumb + header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="flex items-center gap-1 text-xs text-gray-400">
            Dashboard <ChevronRight className="h-3 w-3" /> Coins <ChevronRight className="h-3 w-3" />
            <span className="font-medium text-indigo-600">Coin Purchases</span>
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-800">Coin Purchases</h1>
          <p className="mt-1 max-w-lg text-sm text-gray-400">
            Monitor, verify, analyze, and manage all user coin purchase transactions, payment
            status, and revenue in real-time.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <Filter className="h-4 w-4" /> Filter
          </button>
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <Upload className="h-4 w-4" /> Export
          </button>
          <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 shadow-sm">
            <RotateCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Transaction status cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {transactionCards.map((c) => <StatCard key={c.label} {...c} />)}
      </div>

      {/* Revenue cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {revenueCards.map((c) => <StatCard key={c.label} {...c} />)}
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by TXN ID or Phone..."
            className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <FilterSelect value="Status: All" />
        <FilterSelect value="Method: All" />
        <FilterSelect value="Oct 01 - Oct 28" icon={Calendar} />
      </div>

      {/* Table */}
      <DataTable
        columns={transactionColumns}
        data={paginatedTransactions}
        rowKey="txnId"
        selectable
        selectedRows={selectedRows}
        onSelectRows={setSelectedRows}
        emptyMessage="No transactions found"
      />

      <TablePagination
        page={page}
        pageSize={pageSize}
        totalItems={search.trim() ? filteredTransactions.length : TOTAL_RECORDS}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </div>
  );
};

export default CoinPurchaseHistory;