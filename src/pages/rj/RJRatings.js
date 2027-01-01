import React, { useMemo, useState } from "react";
import useAllRows from "./useAllRows";
import {
  RefreshCw, Download, BarChart3, ChevronRight, Search, ChevronDown, Calendar,
  Star, MessageSquareText, Smile, Star as StarIcon,
} from "lucide-react";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to reviews.service.js             */
/* ------------------------------------------------------------------ */

// Trend shapes below are hand-matched to the reference image (gentle
// zigzag, smooth climb, climb with a late spike, smooth climb) — swap
// for the real time-series once reviews.service.js returns one.
const statCards = [
  {
    label: "Avg Rating", value: "—", delta: "", deltaTone: "text-emerald-600",
    icon: Star, iconBg: "bg-indigo-100", iconColor: "text-indigo-600", stroke: "#4f46e5",
    trend: [],
  },
  {
    label: "Total Reviews", value: "—", delta: "", deltaTone: "text-emerald-600",
    icon: MessageSquareText, iconBg: "bg-violet-100", iconColor: "text-violet-600", stroke: "#7c3aed",
    trend: [],
  },
  {
    label: "5-Star Reviews", value: "—", delta: "", deltaTone: "text-amber-500",
    icon: Smile, iconBg: "bg-amber-100", iconColor: "text-amber-500", stroke: "#f59e0b",
    trend: [],
  },
  {
    label: "Positive Sentiment", value: "—", delta: "", deltaTone: "text-emerald-600",
    icon: Smile, iconBg: "bg-emerald-100", iconColor: "text-emerald-600", stroke: "#22c55e",
    trend: [],
  },
];

// In a real page this comes from reviews.service.js, already paginated
// server-side (page/pageSize as query params, totalItems from the
// response). Flat array here is a stand-in.



/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

function StatCard({ label, value, delta, deltaTone, icon: Icon, iconBg, iconColor, stroke, trend }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full ${iconBg}`}>
          <Icon className={`h-5 w-5 ${iconColor}`} />
        </div>
        <div>
          <p className="text-xs text-gray-400">{label}</p>
          <p className="text-lg font-bold text-gray-800">{value}</p>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className={`text-xs font-medium ${deltaTone}`}>{delta}</span>
        <div className="h-8 w-24">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <Line type="monotone" dataKey="v" stroke={stroke} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function FilterField({ label, children }) {
  return (
    <div>
      <p className="mb-1 text-xs text-gray-500">{label}</p>
      {children}
    </div>
  );
}

function FilterSelect({ value, icon: Icon }) {
  return (
    <button data-unwired className="flex w-full items-center justify-between gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-600 shadow-sm">
      <span className="flex items-center gap-1.5">
        {Icon && <Icon className="h-3.5 w-3.5 text-gray-400" />}
        {value}
      </span>
      <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
    </button>
  );
}

function RatingStars({ count }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <StarIcon
          key={i}
          className={`h-4 w-4 ${i < count ? "fill-amber-400 text-amber-400" : "text-gray-200"}`}
        />
      ))}
    </div>
  );
}

// Column config for the RJ Ratings & Reviews table.
const reviewColumns = [
  {
    key: "rjName",
    label: "RJ Profile",
    render: (row) => (
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
          {row.avatar}
        </span>
        <div>
          <p className="font-semibold text-gray-700">{row.rjName}</p>
          <p className="text-xs text-gray-400">{row.rjId}</p>
        </div>
      </div>
    ),
  },
  { key: "userName", label: "User", render: (row) => <span className="text-gray-600">{row.userName}</span> },
  { key: "preview", label: "Review Preview", render: (row) => <span className="text-gray-600">{row.preview}</span> },
  { key: "rating", label: "Rating", render: (row) => <RatingStars count={row.rating} /> },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const RJRatings = () => {
  const reload = 0;
  const { rows, stats } = useAllRows("rj-review", "reviews", reload);
  const allReviews = useMemo(() => rows.map((r) => ({
    id: r.id, rjId: r.rj.displayCode, rjName: r.rj.fullName, userName: r.user.fullName,
    avatar: r.rj.fullName?.slice(0, 2).toUpperCase(), rating: r.rating, preview: r.reviewPreview || "—",
  })), [rows]);

  const [search, setSearch] = useState("");
  const [selectedRows, setSelectedRows] = useState(["REV-1"]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredReviews = useMemo(() => {
    if (!search.trim()) return allReviews;
    const q = search.toLowerCase();
    return allReviews.filter((row) =>
      [row.rjName, row.rjId, row.userName].some((field) => field.toLowerCase().includes(q))
    );
  }, [search, allReviews]);

  const paginatedReviews = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredReviews.slice(start, start + pageSize);
  }, [filteredReviews, page, pageSize]);

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* Breadcrumb + header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="flex items-center gap-1 text-xs text-gray-400">
            Dashboard <ChevronRight className="h-3 w-3" /> RJ Management <ChevronRight className="h-3 w-3" />
            <span className="font-medium text-indigo-600">RJ Ratings &amp; Reviews</span>
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-800">RJ Ratings &amp; Reviews</h1>
        </div>
        <div className="flex items-center gap-3">
          <button data-unwired className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
          <button data-unwired className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <Download className="h-4 w-4" /> Export
          </button>
          <button data-unwired className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm">
            <BarChart3 className="h-4 w-4" /> Generate Quality Report
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => <StatCard key={s.label} {...s} value={{ "Avg Rating": stats.avgRating, "Total Reviews": stats.totalReviews, "5-Star Reviews": stats.fiveStarReviews, "Positive Sentiment": stats.positiveSentimentPct === undefined ? undefined : `${stats.positiveSentimentPct}%` }[s.label] ?? "—"} />)}
      </div>

      {/* Filter panel */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <FilterField label="Search">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="RJ Name/ID, User..."
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </FilterField>
        <FilterField label="Rating"><FilterSelect value="All Ratings" /></FilterField>
        <FilterField label="Sentiment"><FilterSelect value="All Sentiment" /></FilterField>
        <FilterField label="Status"><FilterSelect value="Published" /></FilterField>
        <FilterField label="Date Range"><FilterSelect value="Last 30 Days" icon={Calendar} /></FilterField>
      </div>

      {/* Table */}
      <DataTable
        columns={reviewColumns}
        data={paginatedReviews}
        rowKey="id"
        selectable
        selectedRows={selectedRows}
        onSelectRows={setSelectedRows}
        emptyMessage="No reviews found"
      />

      <TablePagination
        page={page}
        pageSize={pageSize}
        totalItems={search.trim() ? filteredReviews.length : allReviews.length}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </div>
  );
};

export default RJRatings;