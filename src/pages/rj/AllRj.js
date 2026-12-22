import React, { useMemo, useState } from "react";
import { Search, ChevronDown, Users, Radio, PhoneOff, PhoneCall, Clock } from "lucide-react";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import RjDetailModal from "./RjDetailModal";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to rj.service.js                  */
/* ------------------------------------------------------------------ */

const statCards = [
  { label: "Total RJs", value: "12,540", badge: "+12%", badgeTone: "text-emerald-600",
    icon: Users, iconBg: "bg-indigo-50", iconColor: "text-indigo-600" },
  { label: "Online", value: "2,430", badge: "Live", badgeTone: "text-emerald-600", dot: true,
    icon: Radio, iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
  { label: "Offline", value: "8,120", badge: null,
    icon: PhoneOff, iconBg: "bg-gray-100", iconColor: "text-gray-500" },
  { label: "Busy", value: "1,990", badge: null,
    icon: PhoneCall, iconBg: "bg-amber-50", iconColor: "text-amber-600" },
  { label: "Pending", value: "420", badge: null, highlighted: true,
    icon: Clock, iconBg: "bg-violet-50", iconColor: "text-violet-600" },
];

// In a real page this comes from rj.service.js, already paginated
// server-side (page/pageSize as query params, totalItems from the
// response). Flat array here is a stand-in — pagination below is wired
// exactly as it would be against that real response.
//
// The extra fields (rating, topPerformer, totalCalls, monthlyEarnings,
// callTrends, walletActivities, avgCallDuration, completionRate,
// lastCall) back the RjDetailModal detail view — once rj.service.js
// returns these for real, nothing on the modal side needs to change.
const allRjs = [
  {
    name: "Ananya Singh", email: "ananya.s@lokafrnd.com", avatar: "AS", rjId: "#RJ-8842",
    category: "Friendship", language: "Hindi, English", online: true,
    rating: 4.9, topPerformer: true, totalCalls: "1,240", monthlyEarnings: "₹42,500",
    callTrends: [3, 5, 4, 7, 6, 8, 5].map((v, i) => ({ i, v })),
    walletActivities: [
      { label: "Call Earnings", date: "Today", amount: "+₹420" },
      { label: "Bonus Reward", date: "Yesterday", amount: "+₹500" },
      { label: "Withdrawal", date: "12 Oct", amount: "-₹5,000" },
    ],
    avgCallDuration: "18.5 mins", completionRate: "98.2%", lastCall: "Today, 2:45 PM",
  },
  {
    name: "Arjun Mehta", email: "arjun.game@lokafrnd.com", avatar: "AM", rjId: "#RJ-9012",
    category: "Gaming", language: "Hindi, English", online: true,
    rating: 4.7, topPerformer: false, totalCalls: "980", monthlyEarnings: "₹31,200",
    callTrends: [4, 6, 3, 5, 7, 6, 4].map((v, i) => ({ i, v })),
    walletActivities: [
      { label: "Call Earnings", date: "Today", amount: "+₹310" },
      { label: "Withdrawal", date: "9 Oct", amount: "-₹3,000" },
    ],
    avgCallDuration: "15.2 mins", completionRate: "95.6%", lastCall: "Today, 1:10 PM",
  },
  {
    name: "Priya Sharma", email: "priya.m@lokafrnd.com", avatar: "PS", rjId: "#RJ-7721",
    category: "Music", language: "English", online: false,
    rating: 4.8, topPerformer: false, totalCalls: "1,105", monthlyEarnings: "₹38,900",
    callTrends: [5, 4, 6, 5, 8, 7, 6].map((v, i) => ({ i, v })),
    walletActivities: [
      { label: "Call Earnings", date: "Yesterday", amount: "+₹480" },
      { label: "Bonus Reward", date: "8 Oct", amount: "+₹200" },
    ],
    avgCallDuration: "20.1 mins", completionRate: "97.4%", lastCall: "Yesterday, 6:30 PM",
  },
];

const TOTAL_RECORDS = 12540;

/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

function StatCard({ label, value, badge, badgeTone, dot, highlighted, icon: Icon, iconBg, iconColor }) {
  return (
    <div
      className={`rounded-2xl border bg-white p-4 shadow-sm ${
        highlighted ? "border-l-4 border-l-violet-500 border-y-gray-100 border-r-gray-100" : "border-gray-100"
      }`}
    >
      <div className="flex items-center gap-2">
        <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${iconBg}`}>
          <Icon className={`h-4 w-4 ${iconColor}`} />
        </div>
        <p className="text-sm text-gray-400">{label}</p>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <p className="text-lg font-bold text-gray-800">{value}</p>
        {badge && (
          <span className={`flex items-center gap-1 text-xs font-medium ${badgeTone}`}>
            {dot && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}

function FilterSelect({ label, value }) {
  return (
    <button className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 shadow-sm">
      {label}: <span className="font-medium text-gray-700">{value}</span>
      <ChevronDown className="h-3.5 w-3.5" />
    </button>
  );
}

// Column config for the All RJs table. Row click (wired from the parent
// via onRowClick) opens the RJ detail modal.
const rjColumns = [
  {
    key: "name",
    label: "RJ Profile",
    render: (row) => (
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
          {row.avatar}
        </span>
        <div>
          <p className="font-semibold text-gray-700">{row.name}</p>
          <p className="text-xs text-indigo-500">{row.email}</p>
        </div>
      </div>
    ),
  },
  { key: "rjId", label: "RJ ID", render: (row) => <span className="text-gray-600">{row.rjId}</span> },
  { key: "category", label: "Category", render: (row) => <span className="text-gray-600">{row.category}</span> },
  { key: "language", label: "Language", render: (row) => <span className="text-gray-600">{row.language}</span> },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const AllRj = () => {
  const [search, setSearch] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeRj, setActiveRj] = useState(allRjs[0]);

  // Client-side filter over the mock array. Once rj.service.js is live,
  // `search` gets sent as a query param instead and the server returns an
  // already-filtered, already-paged response.
  const filteredRjs = useMemo(() => {
    if (!search.trim()) return allRjs;
    const q = search.toLowerCase();
    return allRjs.filter((row) =>
      [row.name, row.rjId, row.email].some((field) => field.toLowerCase().includes(q))
    );
  }, [search]);

  const paginatedRjs = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredRjs.slice(start, start + pageSize);
  }, [filteredRjs, page, pageSize]);

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">All RJs</h1>
        <p className="mt-1 text-sm text-gray-400">
          Manage all Relationship Jockeys, monitor performance, earnings, availability, ratings, and
          verification status.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1); // reset to first page whenever the search term changes
          }}
          placeholder="Search by Name or ID..."
          className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3">
        <FilterSelect label="Status" value="All" />
        <FilterSelect label="Verification" value="All" />
      </div>

      {/* Table */}
      <DataTable
        columns={rjColumns}
        data={paginatedRjs}
        rowKey="rjId"
        selectable
        selectedRows={selectedRows}
        onSelectRows={setSelectedRows}
        onRowClick={setActiveRj}
        activeRowKey={activeRj?.rjId}
        emptyMessage="No RJs found"
      />

      <TablePagination
        page={page}
        pageSize={pageSize}
        totalItems={search.trim() ? filteredRjs.length : TOTAL_RECORDS}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />

      {/* RJ detail modal — opens when a row is clicked */}
      <RjDetailModal rj={activeRj} onClose={() => setActiveRj(null)} />
    </div>
  );
};

export default AllRj;