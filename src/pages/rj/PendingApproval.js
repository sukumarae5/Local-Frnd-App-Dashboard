import React, { useMemo, useState } from "react";
import {
  SlidersHorizontal, Upload, FileText, ChevronRight, ChevronDown, Search,
  Clock, Briefcase, ShieldCheck, Ban, Eye, Users, Timer, Calendar,
} from "lucide-react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to rjApproval.service.js          */
/* ------------------------------------------------------------------ */

// Trend shapes below are hand-matched to the reference image (dip-then-
// climb, hill-with-a-dip, staircase rise, gentle zigzag) — swap for the
// real time-series once rjApproval.service.js returns one.
const trendCards = [
  {
    label: "Total Applications", value: "3,245", delta: "+12%", deltaTone: "text-emerald-600",
    icon: FileText, iconBg: "bg-indigo-50", iconColor: "text-indigo-600",
    stroke: "#4f46e5", fill: "#4f46e5",
    trend: [10, 7, 5, 6, 9, 8, 7, 9, 11, 14].map((v, i) => ({ i, v })),
  },
  {
    label: "Pending Review", value: "1,102", delta: "1,102 Left", deltaTone: "text-gray-400",
    icon: Clock, iconBg: "bg-amber-100", iconColor: "text-amber-700",
    stroke: "#b45309", fill: "#b45309",
    trend: [5, 7, 9, 10, 8, 4, 6, 10, 8, 9].map((v, i) => ({ i, v })),
  },
  {
    label: "Approved Today", value: "42", delta: "+5%", deltaTone: "text-emerald-600",
    icon: ShieldCheck, iconBg: "bg-emerald-50", iconColor: "text-emerald-600",
    stroke: "#16a34a", fill: "#16a34a",
    trend: [4, 5, 5, 7, 6, 8, 8, 10, 9, 11].map((v, i) => ({ i, v })),
  },
  {
    label: "Rejected Today", value: "12", delta: "-2%", deltaTone: "text-rose-600",
    icon: Ban, iconBg: "bg-rose-50", iconColor: "text-rose-500",
    stroke: "#e11d48", fill: "#e11d48",
    trend: [7, 10, 6, 8, 5, 9, 6, 7, 5, 6].map((v, i) => ({ i, v })),
  },
];

const progressCards = [
  { label: "Under Review", value: "256", icon: Eye, iconBg: "bg-violet-50", iconColor: "text-violet-600",
    barColor: "bg-violet-600", percent: 62 },
  { label: "KYC Pending", value: "184", icon: Briefcase, iconBg: "bg-amber-50", iconColor: "text-amber-600",
    barColor: "bg-amber-500", percent: 42 },
  { label: "Interview Pending", value: "98", icon: Users, iconBg: "bg-blue-50", iconColor: "text-blue-600",
    barColor: "bg-blue-500", percent: 28 },
];

// In a real page this comes from rjApproval.service.js, already paginated
// server-side (page/pageSize as query params, totalItems from the
// response). Flat array here is a stand-in.
const allApplications = [
  {
    name: "Priya Sharma", avatar: "PS", appId: "#APP-4471", category: "Friendship",
    kycStatus: "KYC Pending", status: "Under Review", statusTone: "bg-amber-100 text-amber-700",
    priority: "High",
  },
  {
    name: "Rahul Verma", avatar: "RV", appId: "#APP-4472", category: "Gaming",
    kycStatus: "KYC Verified", status: "Interview Pending", statusTone: "bg-blue-100 text-blue-700",
    priority: "Medium",
  },
  {
    name: "Sneha Iyer", avatar: "SI", appId: "#APP-4473", category: "Music",
    kycStatus: "KYC Verified", status: "Approved", statusTone: "bg-emerald-100 text-emerald-700",
    priority: "Low",
  },
];

const TOTAL_RECORDS = 3245;

const kycTone = {
  "KYC Pending": "bg-amber-100 text-amber-700",
  "KYC Verified": "bg-emerald-100 text-emerald-700",
};

const priorityTone = {
  High: "bg-rose-100 text-rose-700",
  Medium: "bg-amber-100 text-amber-700",
  Low: "bg-gray-100 text-gray-500",
};

/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

function TrendCard({ label, value, delta, deltaTone, icon: Icon, iconBg, iconColor, stroke, fill, trend }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-full ${iconBg}`}>
          <Icon className={`h-5 w-5 ${iconColor}`} />
        </div>
        <span className={`text-xs font-semibold ${deltaTone}`}>{delta}</span>
      </div>
      <p className="mt-3 text-sm text-gray-400">{label}</p>
      <p className="text-xl font-bold text-gray-800">{value}</p>
      <div className="mt-2 -mx-1 h-12">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={`grad-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={stroke} stopOpacity={0.28} />
                <stop offset="100%" stopColor={stroke} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="v"
              stroke={stroke}
              strokeWidth={2.5}
              fill={`url(#grad-${label})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function ProgressCard({ label, value, icon: Icon, iconBg, iconColor, barColor, percent }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400">{label}</p>
          <p className="text-xl font-bold text-gray-800">{value}</p>
        </div>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
          <Icon className={`h-4.5 w-4.5 ${iconColor}`} />
        </div>
      </div>
      <div className="mt-3 h-1.5 w-full rounded-full bg-gray-100">
        <div className={`h-1.5 rounded-full ${barColor}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function AvgApprovalCard() {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400">Avg Approval Time</p>
          <p className="text-xl font-bold text-gray-800">2.4h</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50">
          <Timer className="h-4.5 w-4.5 text-violet-600" />
        </div>
      </div>
      <p className="mt-3 text-xs text-gray-400">Improved by 12m from yesterday</p>
    </div>
  );
}

function FilterSelect({ label }) {
  return (
    <button className="flex w-full items-center justify-between gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-500 shadow-sm">
      {label}
      <ChevronDown className="h-3.5 w-3.5" />
    </button>
  );
}

// Column config for the Pending Approval RJs table.
const applicationColumns = [
  {
    key: "name",
    label: "Profile",
    render: (row) => (
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
          {row.avatar}
        </span>
        <p className="font-semibold text-gray-700">{row.name}</p>
      </div>
    ),
  },
  { key: "appId", label: "App ID", render: (row) => <span className="text-gray-600">{row.appId}</span> },
  { key: "category", label: "Category", render: (row) => <span className="text-gray-600">{row.category}</span> },
  {
    key: "kycStatus",
    label: "KYC Status",
    render: (row) => (
      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${kycTone[row.kycStatus]}`}>
        {row.kycStatus}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${row.statusTone}`}>
        {row.status}
      </span>
    ),
  },
  {
    key: "priority",
    label: "Priority",
    render: (row) => (
      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${priorityTone[row.priority]}`}>
        {row.priority}
      </span>
    ),
  },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const PendingApproval = () => {
  const [search, setSearch] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredApplications = useMemo(() => {
    if (!search.trim()) return allApplications;
    const q = search.toLowerCase();
    return allApplications.filter((row) =>
      [row.name, row.appId, row.category].some((field) => field.toLowerCase().includes(q))
    );
  }, [search]);

  const paginatedApplications = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredApplications.slice(start, start + pageSize);
  }, [filteredApplications, page, pageSize]);

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* Breadcrumb */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="flex items-center gap-1 text-xs text-gray-400">
            Dashboard <ChevronRight className="h-3 w-3" /> RJ Management <ChevronRight className="h-3 w-3" />
            <span className="font-medium text-indigo-600">Pending Approval</span>
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-800">Pending Approval RJs</h1>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <SlidersHorizontal className="h-4 w-4" /> Advanced Filters
          </button>
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <Upload className="h-4 w-4" /> Export
          </button>
          <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm">
            <FileText className="h-4 w-4" /> Approval Guidelines
          </button>
        </div>
      </div>

      {/* Trend stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {trendCards.map((c) => <TrendCard key={c.label} {...c} />)}
      </div>

      {/* Progress stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {progressCards.map((c) => <ProgressCard key={c.label} {...c} />)}
        <AvgApprovalCard />
      </div>

      {/* Filter panel */}
      <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search ID, Name, Mobile"
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <FilterSelect label="Application Status" />
          <FilterSelect label="KYC Status" />
          <FilterSelect label="Experience" />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FilterSelect label="Category" />
          <FilterSelect label="Language" />
          <FilterSelect label="Gender" />
          <button className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-100 px-3 py-2.5 text-sm font-medium text-indigo-700 shadow-sm">
            <Calendar className="h-3.5 w-3.5" /> Date Range
          </button>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={applicationColumns}
        data={paginatedApplications}
        rowKey="appId"
        selectable
        selectedRows={selectedRows}
        onSelectRows={setSelectedRows}
        emptyMessage="No pending applications found"
      />

      <TablePagination
        page={page}
        pageSize={pageSize}
        totalItems={search.trim() ? filteredApplications.length : TOTAL_RECORDS}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </div>
  );
};

export default PendingApproval;