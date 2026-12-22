import React, { useMemo, useState } from "react";
import {
  Users, CheckCircle2, PhoneCall, Hourglass, PhoneIncoming, Gauge, Wallet, Star,
  Filter, Tag, Languages, RotateCcw, MicOff, Headphones, PhoneOff, Smartphone,
  BatteryFull, Signal,
} from "lucide-react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to rj.service.js                  */
/* ------------------------------------------------------------------ */

// Trend shapes below are hand-matched to the reference image (gentle
// wave, steady climb, wave-then-dip, wave-then-dip) — swap for the real
// time-series once rj.service.js returns one.
const trendCards = [
  {
    label: "Online RJs", value: "2,430", icon: Users, iconBg: "bg-indigo-50", iconColor: "text-indigo-600",
    stroke: "#4f46e5", trend: [6, 8, 6, 9, 7, 10, 8, 11, 9, 12].map((v, i) => ({ i, v })),
  },
  {
    label: "Available RJs", value: "1,150", icon: CheckCircle2, iconBg: "bg-emerald-50", iconColor: "text-emerald-600",
    stroke: "#16a34a", trend: [4, 5, 6, 6, 7, 8, 8, 9, 10, 11].map((v, i) => ({ i, v })),
  },
  {
    label: "Busy on Calls", value: "980", icon: PhoneCall, iconBg: "bg-amber-50", iconColor: "text-amber-600",
    stroke: "#d97706", trend: [7, 9, 8, 10, 7, 8, 6, 7, 5, 6].map((v, i) => ({ i, v })),
  },
  {
    label: "Waiting", value: "300", icon: Hourglass, iconBg: "bg-violet-50", iconColor: "text-violet-600",
    stroke: "#7c3aed", trend: [8, 9, 7, 8, 6, 7, 5, 6, 4, 5].map((v, i) => ({ i, v })),
  },
];

const summaryCards = [
  { label: "Calls in Progress", value: "980", delta: "+12%", deltaTone: "text-emerald-600",
    icon: PhoneIncoming, iconBg: "bg-indigo-50", iconColor: "text-indigo-600" },
  { label: "Avg Response", value: "1.2s", delta: "+0.3s", deltaTone: "text-emerald-600",
    icon: Gauge, iconBg: "bg-blue-50", iconColor: "text-blue-600" },
  { label: "Earnings Today", value: "₹1,45,000", delta: "+24%", deltaTone: "text-emerald-600",
    icon: Wallet, iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
  { label: "Avg Rating", value: "4.8", delta: "Stable", deltaTone: "text-amber-500",
    icon: Star, iconBg: "bg-amber-50", iconColor: "text-amber-500" },
];

// In a real page this comes from rj.service.js, already paginated
// server-side (page/pageSize as query params, totalItems from the
// response). Flat array here is a stand-in.
//
// The extra fields (photo, currentCall) back the Live Activity call
// monitoring card for whichever RJ is on an active call — once
// rj.service.js returns these for real, nothing on the panel side needs
// to change.
const allOnlineRjs = [
  {
    name: "Ananya Singh", avatar: "AS", language: "Hindi, English", rjId: "RJ-9921",
    status: "ON CALL", statusTone: "bg-amber-100 text-amber-700", currentUser: "Rahul M.", duration: "12:4",
    currentCall: { timer: "14:32", caller: "Rahul M.", quality: "Excellent" },
  },
  {
    name: "Arjun Verma", avatar: "AV", language: "Hindi, Punjabi", rjId: "RJ-8842",
    status: "AVAILABLE", statusTone: "bg-emerald-100 text-emerald-700", currentUser: "—", duration: "—",
  },
];

const TOTAL_RECORDS = 2430;

const liveActivity = [
  { text: "RJ Arjun went online", who: "Arjun", meta: "2 mins ago", dot: "bg-emerald-500" },
  { text: "RJ Ananya Singh accepted a call", who: "Ananya Singh", meta: "5 mins ago", dot: "bg-amber-500" },
  { text: "System Backup completed", meta: "12 mins ago", dot: "bg-indigo-500" },
];

// Static bar heights standing in for a live call-quality waveform — swap
// for a real audio-level stream once call.service.js exposes one.
const waveformBars = [4, 8, 5, 10, 6, 9, 4, 7, 10, 5, 8, 6, 9, 5, 7, 4, 8, 6, 10, 5];

/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

function TrendCard({ label, value, icon: Icon, iconBg, iconColor, stroke, trend }) {
  return (
    <div className="relative rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <span className="absolute right-4 top-4 h-2 w-2 rounded-full bg-emerald-500" />
      <div className={`flex h-10 w-10 items-center justify-center rounded-full ${iconBg}`}>
        <Icon className={`h-5 w-5 ${iconColor}`} />
      </div>
      <p className="mt-3 text-sm text-gray-400">{label}</p>
      <p className="text-xl font-bold text-gray-800">{value}</p>
      <div className="mt-2 h-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={`grad-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={stroke} stopOpacity={0.25} />
                <stop offset="100%" stopColor={stroke} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke={stroke} strokeWidth={2} fill={`url(#grad-${label})`} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, delta, deltaTone, icon: Icon, iconBg, iconColor }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400">{label}</p>
          <p className="text-xl font-bold text-gray-800">{value}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-full ${iconBg}`}>
          <Icon className={`h-5 w-5 ${iconColor}`} />
        </div>
      </div>
      <p className={`mt-2 text-xs font-medium ${deltaTone}`}>{delta}</p>
    </div>
  );
}

function FilterSelect({ icon: Icon, label }) {
  return (
    <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-500 shadow-sm">
      <Icon className="h-4 w-4 text-gray-400" /> {label}
    </button>
  );
}

// Column config for the Online RJs table.
const rjColumns = [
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
          <p className="text-xs text-gray-400">{row.language}</p>
        </div>
      </div>
    ),
  },
  { key: "rjId", label: "RJ ID", render: (row) => <span className="text-gray-600">{row.rjId}</span> },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <span className={`flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${row.statusTone}`}>
        {row.status === "ON CALL" ? <PhoneCall className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
        {row.status}
      </span>
    ),
  },
  { key: "currentUser", label: "Current User", render: (row) => <span className="text-gray-600">{row.currentUser}</span> },
  { key: "duration", label: "Duration", render: (row) => <span className="text-gray-400">{row.duration}</span> },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const OnlineRJ = () => {
  const [selectedRows, setSelectedRows] = useState(["RJ-9921"]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const paginatedRjs = useMemo(() => {
    const start = (page - 1) * pageSize;
    return allOnlineRjs.slice(start, start + pageSize);
  }, [page, pageSize]);

  // The Live Activity panel shows whichever RJ currently has an active
  // call — once call.service.js is live, this comes from a real-time
  // subscription instead of scanning the mock array.
  const onCallRj = allOnlineRjs.find((r) => r.currentCall);

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#f6f5fb] lg:grid-cols-[1fr_320px]">
      {/* Left column — main content */}
      <div className="space-y-4 p-6">
        {/* Trend stat cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {trendCards.map((c) => <TrendCard key={c.label} {...c} />)}
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {summaryCards.map((c) => <SummaryCard key={c.label} {...c} />)}
        </div>

        {/* Filter panel */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FilterSelect icon={Filter} label="Status: All" />
          <FilterSelect icon={Tag} label="Category: All" />
          <FilterSelect icon={Languages} label="Language: All" />
          <button className="flex items-center justify-center gap-1.5 rounded-xl border border-indigo-100 bg-white px-3 py-2.5 text-sm font-medium text-indigo-600 shadow-sm">
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </button>
        </div>

        {/* Table */}
        <DataTable
          columns={rjColumns}
          data={paginatedRjs}
          rowKey="rjId"
          selectable
          selectedRows={selectedRows}
          onSelectRows={setSelectedRows}
          emptyMessage="No online RJs found"
        />

        <TablePagination
          page={page}
          pageSize={pageSize}
          totalItems={TOTAL_RECORDS}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </div>

      {/* Right column — Live Activity panel */}
      <aside className="space-y-4 border-l border-gray-100 bg-[#f2f0fb] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wide text-gray-700">Live Activity</h2>
          <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Real-Time
          </span>
        </div>

        <div className="space-y-3">
          {liveActivity.map((a, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${a.dot}`} />
              <div>
                <p className="text-sm text-gray-700">{a.text}</p>
                <p className="text-xs text-gray-400">{a.meta}</p>
              </div>
            </div>
          ))}
        </div>

        {onCallRj && (
          <>
            {/* Current RJ */}
            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                {onCallRj.photo ? (
                  <img src={onCallRj.photo} alt={onCallRj.name} className="h-11 w-11 rounded-full object-cover" />
                ) : (
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-600">
                    {onCallRj.avatar}
                  </span>
                )}
                <div>
                  <p className="text-sm font-semibold text-gray-800">{onCallRj.name}</p>
                  <p className="flex items-center gap-1 text-xs font-medium text-rose-500">
                    <PhoneCall className="h-3 w-3" /> Currently In Call
                  </p>
                </div>
              </div>
            </div>

            {/* Call monitoring */}
            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500">Call Monitoring</h3>
                <span className="text-sm font-semibold text-amber-600">{onCallRj.currentCall.timer}</span>
              </div>
              <div className="mt-3 flex h-8 items-end gap-0.5">
                {waveformBars.map((h, i) => (
                  <span
                    key={i}
                    className="w-1 flex-1 rounded-full bg-indigo-400"
                    style={{ height: `${h * 10}%` }}
                  />
                ))}
              </div>
              <div className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Caller:</span>
                  <span className="font-medium text-gray-700">{onCallRj.currentCall.caller}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Quality:</span>
                  <span className="font-medium text-emerald-600">{onCallRj.currentCall.quality}</span>
                </div>
              </div>
              <div className="mt-4 flex justify-around border-t border-gray-100 pt-3">
                <button className="flex flex-col items-center gap-1 text-gray-500">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100">
                    <MicOff className="h-4 w-4" />
                  </span>
                  <span className="text-[11px]">Mute</span>
                </button>
                <button className="flex flex-col items-center gap-1 text-gray-500">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100">
                    <Headphones className="h-4 w-4" />
                  </span>
                  <span className="text-[11px]">Listen</span>
                </button>
                <button className="flex flex-col items-center gap-1 text-rose-500">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-50">
                    <PhoneOff className="h-4 w-4" />
                  </span>
                  <span className="text-[11px]">End</span>
                </button>
              </div>
            </div>

            {/* Device status */}
            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-500">Device Status</h3>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Smartphone className="h-4 w-4 text-gray-400" />
                <span className="font-medium">iPhone 15, iOS 17</span>
              </div>
              <p className="mt-0.5 text-xs text-gray-400">Last ping: Just now</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-gray-100 p-2.5 text-center">
                  <p className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wide text-gray-400">
                    <BatteryFull className="h-3 w-3 text-emerald-500" /> Battery
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">85%</p>
                </div>
                <div className="rounded-xl border border-gray-100 p-2.5 text-center">
                  <p className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wide text-gray-400">
                    <Signal className="h-3 w-3 text-blue-500" /> Network
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">5G Strong</p>
                </div>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};

export default OnlineRJ;