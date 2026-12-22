import React, { useMemo, useState } from "react";
import {
  SlidersHorizontal, GitCompareArrows, Upload, RotateCw, Search, ChevronDown,
  Calendar, Users, Star, Phone, ClipboardCheck, CheckCircle2, Clock, Timer,
  Wallet, Smile, Sparkles, X, ChevronLeft, ChevronRight,
} from "lucide-react";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import DataTable from "../../components/table/DataTable";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to rjPerformance.service.js       */
/* ------------------------------------------------------------------ */

// Trend shapes below are hand-matched to the reference image (small
// gentle waves per card) — swap for the real time-series once
// rjPerformance.service.js returns one.
const wave = (seed) => seed.map((v, i) => ({ i, v }));

const rowOneCards = [
  { label: "Total Active RJs", value: "1,284", delta: "+2%", deltaTone: "text-emerald-600",
    icon: Users, stroke: "#6366f1", trend: wave([4, 6, 5, 7, 6, 8]) },
  { label: "Average Rating", value: "4.8/5.0", delta: "+0.2%", deltaTone: "text-emerald-600",
    icon: Star, stroke: "#6366f1", trend: wave([5, 4, 6, 5, 7, 6]) },
  { label: "Calls Today", value: "45,320", delta: "+5%", deltaTone: "text-emerald-600",
    icon: Phone, stroke: "#6366f1", trend: wave([4, 5, 5, 6, 7, 8]) },
  { label: "Call Acceptance", value: "96.4%", delta: "+1.2%", deltaTone: "text-emerald-600",
    icon: ClipboardCheck, stroke: "#6366f1", trend: wave([5, 6, 5, 6, 7, 6]) },
  { label: "Completion Rate", value: "98.2%", delta: "+0.9%", deltaTone: "text-emerald-600",
    icon: CheckCircle2, stroke: "#6366f1", trend: wave([6, 5, 6, 5, 6, 7]) },
];

const rowTwoCards = [
  { label: "Avg Duration", value: "12m 45s", delta: null, deltaTone: "",
    icon: Clock, stroke: "#6366f1", trend: wave([5, 6, 5, 7, 6, 7]) },
  { label: "Response Time", value: "1.2s", delta: "-0.3s", deltaTone: "text-rose-500",
    icon: Timer, stroke: "#fb7185", trend: wave([8, 6, 7, 5, 4, 3]) },
  { label: "Monthly Earnings", value: "₹85.4L", delta: "+16%", deltaTone: "text-emerald-600",
    icon: Wallet, stroke: "#6366f1", trend: wave([4, 5, 6, 5, 7, 8]) },
  { label: "CSAT Score", value: "92%", delta: "+4%", deltaTone: "text-emerald-600",
    icon: Smile, stroke: "#6366f1", trend: wave([5, 6, 6, 7, 7, 8]) },
];

// In a real page this comes from rjPerformance.service.js, already
// paginated server-side. Flat array here is a stand-in.
const allRjs = [
  {
    rjId: "RJ-88291", name: "Ananya Singh", avatar: "AS", category: "Lifestyle",
    rating: 4.9, score: 92, completed: "4,281", earning: "₹2.4L",
    role: "Lifestyle Lead", performanceTag: "EXCELLENT PERFORMANCE", grade: "A+",
    callQuality: 98.5, attendance: 100, csat: "4.9/5", responseTime: "0.8s",
    completedCalls: "4,120", missedCalls: "12", avgConversation: "14m 20s",
  },
  {
    rjId: "RJ-90201", name: "Rohan Mehta", avatar: "RM", category: "Finance",
    rating: 4.7, score: 84, completed: "3,902", earning: "₹1.8L",
  },
  {
    rjId: "RJ-77410", name: "Sarah Khan", avatar: "SK", category: "Tech Support",
    rating: 4.5, score: 78, completed: "2,560", earning: "₹1.5L",
  },
];

const TOTAL_RECORDS = 1284;
const PAGE_SIZE = 10;

// Daily performance trend for the bottom-left chart card — swap for the
// real series once rjPerformance.service.js returns one.
const dailyScoreTrend = [40, 55, 48, 60, 52, 70, 65, 85, 78, 90].map((v, i) => ({ i, v }));

// Heatmap intensity grid (2 rows × 12 half-hour-ish buckets) standing in
// for real call-volume-by-hour data — swap once available.
const heatmapRows = [
  [2, 3, 5, 8, 6, 9, 7, 4, 3, 6, 8, 5],
  [3, 4, 6, 7, 9, 8, 5, 6, 4, 7, 6, 3],
];

/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

function MiniStatCard({ label, value, delta, deltaTone, icon: Icon, stroke, trend }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50">
          <Icon className="h-4 w-4 text-indigo-500" />
        </div>
        {delta && <span className={`text-[11px] font-semibold ${deltaTone}`}>{delta}</span>}
      </div>
      <p className="mt-2 text-[11px] text-gray-400">{label}</p>
      <p className="text-base font-bold text-gray-800">{value}</p>
      <div className="mt-1 h-6">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trend} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <Line type="monotone" dataKey="v" stroke={stroke} strokeWidth={1.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function PerfScoreCard() {
  return (
    <div className="flex h-full flex-col justify-between rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white shadow-sm">
      <div className="flex items-center justify-between">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
          <Sparkles className="h-4 w-4" />
        </span>
        <span className="text-[11px] font-semibold text-emerald-300">+3%</span>
      </div>
      <div>
        <p className="text-xs text-indigo-100">Perf Score</p>
        <p className="text-2xl font-bold">88/100</p>
      </div>
    </div>
  );
}

// Simple SVG ring gauge — avoids pulling in a chart lib just for one
// circular score indicator.
function ScoreRing({ value, size = 120, stroke = 10 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - value / 100);
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} stroke="#eef2ff" strokeWidth={stroke} fill="none" />
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        stroke="#4f46e5" strokeWidth={stroke} fill="none"
        strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
      />
    </svg>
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

function RatingStars({ value }) {
  return (
    <span className="flex items-center gap-1 text-gray-700">
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {value}
    </span>
  );
}

// Column config for the RJ Performance table.
const performanceColumns = [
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
          <p className="text-xs text-gray-400">{row.rjId}</p>
        </div>
      </div>
    ),
  },
  { key: "category", label: "Category", render: (row) => <span className="text-gray-600">{row.category}</span> },
  { key: "rating", label: "Rating", render: (row) => <RatingStars value={row.rating} /> },
  {
    key: "score",
    label: "Score",
    render: (row) => (
      <div className="flex items-center gap-2">
        <ScoreRing value={row.score} size={22} stroke={3} />
        <span className="text-gray-700">{row.score}</span>
      </div>
    ),
  },
  { key: "completed", label: "Completed", render: (row) => <span className="text-gray-700">{row.completed}</span> },
  { key: "earning", label: "Earning", render: (row) => <span className="font-medium text-indigo-600">{row.earning}</span> },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const RJPerformance = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [activeRj, setActiveRj] = useState(allRjs[0]);

  const filteredRjs = useMemo(() => {
    if (!search.trim()) return allRjs;
    const q = search.toLowerCase();
    return allRjs.filter((row) =>
      [row.name, row.rjId].some((field) => field.toLowerCase().includes(q))
    );
  }, [search]);

  // Client-side slice over the mock array. Once rjPerformance.service.js
  // is live, `page`/PAGE_SIZE get sent as query params instead and the
  // server returns an already-paged response.
  const paginatedRjs = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredRjs.slice(start, start + PAGE_SIZE);
  }, [filteredRjs, page]);

  const totalPages = Math.max(1, Math.ceil(TOTAL_RECORDS / PAGE_SIZE));
  const rangeStart = filteredRjs.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, filteredRjs.length);

  return (
    <div className="min-h-screen bg-[#f6f5fb] p-6">
      {/* Header */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">RJ Performance</h1>
          <p className="mt-1 max-w-lg text-sm text-gray-400">
            Monitor Relationship Jockey performance, productivity, call quality, customer
            satisfaction, earnings, and operational efficiency.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 shadow-sm">
            <SlidersHorizontal className="h-4 w-4" /> Advanced Filters
          </button>
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 shadow-sm">
            <GitCompareArrows className="h-4 w-4" /> Compare RJs
          </button>
          <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-medium text-white shadow-sm">
            <Upload className="h-4 w-4" /> Export
          </button>
          <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 shadow-sm">
            <RotateCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="mb-4 flex gap-3">
        <div className="flex-1 space-y-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {rowOneCards.map((c) => <MiniStatCard key={c.label} {...c} />)}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {rowTwoCards.map((c) => <MiniStatCard key={c.label} {...c} />)}
          </div>
        </div>
        <div className="hidden w-40 flex-shrink-0 lg:block">
          <PerfScoreCard />
        </div>
      </div>

      {/* Main two-column layout */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_320px]">
        {/* Left column */}
        <div className="space-y-4">
          {/* Filter bar */}
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name or ID..."
                className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <FilterSelect value="Performance: All" />
            <FilterSelect value="Category: All" />
            <FilterSelect value="Last 30 Days" icon={Calendar} />
            <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 shadow-sm">
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>

          {/* Table */}
          <DataTable
            columns={performanceColumns}
            data={paginatedRjs}
            rowKey="rjId"
            onRowClick={setActiveRj}
            activeRowKey={activeRj?.rjId}
            emptyMessage="No RJs found"
          />

          {/* Pagination — compact pill style to match the reference */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm sm:flex-row">
            <p className="text-xs text-gray-400">
              Showing {rangeStart}-{rangeEnd} of {TOTAL_RECORDS.toLocaleString()} RJs
            </p>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50 disabled:opacity-40"
                aria-label="Previous page"
              >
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
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50 disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Daily trend + heatmap */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <h3 className="mb-2 text-sm font-semibold text-gray-700">Daily Performance Score Trend</h3>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyScoreTrend} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
                    <Line type="monotone" dataKey="v" stroke="#4f46e5" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <h3 className="mb-2 text-sm font-semibold text-gray-700">Peak Calling Hours Heatmap</h3>
              <div className="space-y-1">
                {heatmapRows.map((row, ri) => (
                  <div key={ri} className="flex gap-1">
                    {row.map((intensity, ci) => (
                      <div
                        key={ci}
                        className="h-4 flex-1 rounded-sm"
                        style={{ backgroundColor: `rgba(79, 70, 229, ${intensity / 10})` }}
                      />
                    ))}
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[10px] text-gray-400">
                <span>00:00</span>
                <span>12:00</span>
                <span>23:59</span>
              </div>
            </div>
          </div>

          {/* Targets */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-700">Monthly Call Target</h3>
                <span className="text-xs font-semibold text-indigo-600">92% Achieved</span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-100">
                <div className="h-2 rounded-full bg-indigo-600" style={{ width: "92%" }} />
              </div>
              <p className="mt-2 text-xs text-gray-400">Current: 920,000 / Target: 1,000,000</p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-700">Monthly Revenue Target</h3>
                <span className="text-xs font-semibold text-violet-600">71% Achieved</span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-100">
                <div className="h-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-500" style={{ width: "71%" }} />
              </div>
              <p className="mt-2 text-xs text-gray-400">Current: ₹85.4L / Target: ₹1.2Cr (71% completion)</p>
            </div>
          </div>
        </div>

        {/* Right column — RJ Deep Dive panel */}
        {activeRj && (
          <aside className="h-fit space-y-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-800">RJ Deep Dive</h2>
              <button
                type="button"
                onClick={() => setActiveRj(null)}
                className="rounded-md p-1 text-gray-400 hover:bg-gray-100"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col items-center text-center">
              {activeRj.photo ? (
                <img src={activeRj.photo} alt={activeRj.name} className="h-16 w-16 rounded-full object-cover" />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-lg font-semibold text-indigo-600">
                  {activeRj.avatar}
                </span>
              )}
              <h3 className="mt-2 text-base font-bold text-gray-800">{activeRj.name}</h3>
              <p className="text-xs text-indigo-500">
                {activeRj.rjId} · {activeRj.role || activeRj.category}
              </p>
              {activeRj.performanceTag && (
                <span className="mt-2 rounded-full bg-indigo-600 px-3 py-1 text-[11px] font-semibold text-white">
                  {activeRj.performanceTag}
                </span>
              )}
            </div>

            <div className="flex flex-col items-center">
              <div className="relative">
                <ScoreRing value={activeRj.score} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-indigo-700">{activeRj.score}</span>
                  <span className="text-[9px] uppercase tracking-wide text-gray-400">Overall Score</span>
                </div>
              </div>
              {activeRj.grade && (
                <p className="mt-1 text-xs font-medium text-gray-500">Grade {activeRj.grade}</p>
              )}
            </div>

            {activeRj.callQuality !== undefined && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[11px] text-gray-400">
                    <span>Call Quality</span><span>{activeRj.callQuality}%</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-gray-100">
                    <div className="h-1.5 rounded-full bg-indigo-500" style={{ width: `${activeRj.callQuality}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-gray-400">
                    <span>Attendance</span><span>{activeRj.attendance}%</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-gray-100">
                    <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${activeRj.attendance}%` }} />
                  </div>
                </div>
                <div>
                  <p className="text-[11px] text-gray-400">CSAT</p>
                  <p className="text-sm font-semibold text-gray-800">{activeRj.csat}</p>
                </div>
                <div>
                  <p className="text-[11px] text-gray-400">Response</p>
                  <p className="text-sm font-semibold text-gray-800">{activeRj.responseTime}</p>
                </div>
              </div>
            )}

            {activeRj.completedCalls && (
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Call Performance
                </h4>
                <div className="space-y-1.5 border-t border-gray-100 pt-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Completed Calls</span>
                    <span className="font-medium text-gray-700">{activeRj.completedCalls}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Missed/Dropped</span>
                    <span className="font-medium text-rose-500">{activeRj.missedCalls}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Avg. Conversation</span>
                    <span className="font-medium text-gray-700">{activeRj.avgConversation}</span>
                  </div>
                </div>
              </div>
            )}

            <button className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">
              View Full Report
            </button>
          </aside>
        )}
      </div>
    </div>
  );
};

export default RJPerformance;