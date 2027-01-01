import React, { useState } from "react";
import useRjPresence from "./useRjPresence";
import {
  RefreshCw, Download, Send, UserX, CalendarClock, Coffee, LogOut,
  AlertTriangle, Search, ChevronDown, SlidersHorizontal, Star,
} from "lucide-react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to rj.service.js                  */
/* ------------------------------------------------------------------ */

// Trend shapes below are hand-matched to the reference image (sharp
// mountain peak, small jagged peaks, gentle wave, near-flat) — swap for
// the real time-series once rj.service.js returns one.
const trendCards = [
  {
    label: "Total Offline RJs", value: "—", badge: "", badgeTone: "bg-rose-50 text-rose-500",
    icon: UserX, stroke: "#fb7185",
    trend: [],
  },
  {
    label: "Offline Today", value: "—", badge: "", badgeTone: "bg-rose-50 text-rose-500",
    icon: CalendarClock, stroke: "#fb7185",
    trend: [],
  },
  {
    label: "On Scheduled Break", value: "—", badge: "", badgeTone: "bg-indigo-50 text-indigo-500",
    icon: Coffee, stroke: "#a5b4fc",
    trend: [],
  },
  {
    label: "Logged Out Normally", value: "—", badge: "", badgeTone: "bg-gray-100 text-gray-400",
    icon: LogOut, stroke: "#e5e7eb",
    trend: [],
  },
];

const summaryCards = [
  { label: "Unexpected Offline", value: "—", valueTone: "text-rose-600",
    note: "", noteTone: "text-rose-500", noteIcon: AlertTriangle },
  { label: "Avg Offline Duration", value: "—", valueTone: "text-gray-800",
    note: "", noteTone: "text-gray-400" },
  { label: "Last 24h Active", value: "—", valueTone: "text-gray-800",
    note: "", noteTone: "text-blue-500" },
  { label: "Avg Monthly Earnings", value: "—", valueTone: "text-gray-800",
    note: "", noteTone: "text-indigo-500" },
];

// In a real page this comes from rj.service.js, already paginated
// server-side (page/pageSize as query params, totalItems from the
// response). Flat array here is a stand-in.

/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

function TrendCard({ label, value, badge, badgeTone, icon: Icon, stroke, trend }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-50">
          <Icon className="h-4.5 w-4.5 text-gray-400" />
        </div>
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${badgeTone}`}>{badge}</span>
      </div>
      <p className="mt-3 text-sm text-gray-400">{label}</p>
      <p className="text-xl font-bold text-gray-800">{value}</p>
      <div className="mt-1 h-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={`grad-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={stroke} stopOpacity={0.4} />
                <stop offset="100%" stopColor={stroke} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke={stroke} strokeWidth={1.5} fill={`url(#grad-${label})`} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, valueTone, note, noteTone, noteIcon: NoteIcon }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-400">{label}</p>
      <p className={`text-xl font-bold ${valueTone}`}>{value}</p>
      <p className={`mt-2 flex items-center gap-1 text-xs font-medium ${noteTone}`}>
        {NoteIcon && <NoteIcon className="h-3 w-3" />} {note}
      </p>
    </div>
  );
}

function FilterField({ label, children }) {
  return (
    <div>
      <p className="mb-1 text-xs text-gray-400">{label}</p>
      {children}
    </div>
  );
}

function FilterSelect({ value }) {
  return (
    <button data-unwired className="flex w-full items-center justify-between gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-600 shadow-sm">
      {value}
      <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
    </button>
  );
}

function RatingStars({ count }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i < count ? "fill-amber-400 text-amber-400" : "text-gray-200"}`}
        />
      ))}
    </div>
  );
}

// Column config for the Offline RJs table.
const offlineColumns = [
  {
    key: "name",
    label: "Profile",
    render: (row) => (
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
          {row.avatar}
        </span>
        <div>
          <p className="font-semibold text-gray-700">{row.name}</p>
          <p className="text-xs text-indigo-400">{row.language}</p>
        </div>
      </div>
    ),
  },
  { key: "rjId", label: "RJ ID", render: (row) => <span className="text-gray-600">{row.rjId}</span> },
  { key: "category", label: "Category", render: (row) => <span className="text-gray-600">{row.category}</span> },
  { key: "rating", label: "Rating", render: (row) => <RatingStars count={row.rating} /> },
  { key: "offlineSince", label: "Offline Since", render: (row) => <span className="text-gray-600">{row.offlineSince}</span> },
  { key: "reason", label: "Reason", render: (row) => <span className="text-gray-600">{row.reason}</span> },
  { key: "monthlyEarnings", label: "Monthly Earnings", render: (row) => <span className="text-gray-700">{row.monthlyEarnings}</span> },
  {
    key: "actions",
    label: "Actions",
    render: () => (
      <button data-unwired className="text-gray-400 hover:text-gray-600" aria-label="Row actions">
        ⋯
      </button>
    ),
  },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const OfflineRJ = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);
  const { rjs, total, counts } = useRjPresence({ online: false, search, page, pageSize });

  const paginatedRjs = rjs.map((r) => ({
    id: r.id,
    rjId: r.displayCode,
    name: r.fullName,
    avatar: r.fullName?.slice(0, 2).toUpperCase(),
    language: r.languages?.join(", ") || "—",
    category: r.categories?.join(", ") || "—",
    rating: Math.round(r.avgRating || 0),
    status: "ONLINE",
    currentUser: "—",
    duration: "—",
    offlineSince: r.lastActiveAt ? new Date(r.lastActiveAt).toLocaleString("en-IN") : "—",
    reason: "—",
    monthlyEarnings: "—",
  }));

  // the first card shows the real offline count
  const liveTrendCards = trendCards.map((c, i) => (i === 0 ? { ...c, value: counts.offline ?? "—" } : c));

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Offline RJs Management</h1>
          <p className="mt-1 max-w-md text-sm text-gray-400">
            Real-time status monitoring and availability analysis of RJ partners.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button data-unwired className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
          <button data-unwired className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <Download className="h-4 w-4" /> Export
          </button>
          <button data-unwired className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm">
            <Send className="h-4 w-4" /> Send Notification
          </button>
        </div>
      </div>

      {/* Trend stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {liveTrendCards.map((c) => <TrendCard key={c.label} {...c} />)}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summaryCards.map((c) => <SummaryCard key={c.label} {...c} />)}
      </div>

      {/* Filter panel */}
      <div className="space-y-3 rounded-2xl border border-indigo-50 bg-indigo-50/40 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FilterField label="Search RJ">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Name or RJ ID..."
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </FilterField>
          <FilterField label="Offline Reason"><FilterSelect value="All Reasons" /></FilterField>
          <FilterField label="Last Active"><FilterSelect value="Any Time" /></FilterField>
          <FilterField label="Category"><FilterSelect value="All Categories" /></FilterField>
        </div>
        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-3 lg:w-1/2">
          <FilterField label="Language"><FilterSelect value="All Languages" /></FilterField>
          <button data-unwired className="flex items-center gap-1.5 pb-2.5 text-sm font-medium text-indigo-600">
            <SlidersHorizontal className="h-3.5 w-3.5" /> More Filters
          </button>
          <button data-unwired className="pb-2.5 text-sm font-medium text-indigo-600">Clear All</button>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={offlineColumns}
        data={paginatedRjs}
        rowKey="rjId"
        selectable
        selectedRows={selectedRows}
        onSelectRows={setSelectedRows}
        emptyMessage="No offline RJs found"
      />

      <TablePagination
        page={page}
        pageSize={pageSize}
        totalItems={total}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </div>
  );
};

export default OfflineRJ;