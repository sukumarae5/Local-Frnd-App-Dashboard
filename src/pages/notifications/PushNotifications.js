import React, { useState } from "react";
import {
  Zap,
  CalendarCheck,
  Clock,
  CheckCircle2,
  Mail,
  Target,
  AlertCircle,
  FileEdit,
  Download,
  CalendarClock,
  Send,
  Image as ImageIcon,
  Smartphone,
  Tablet,
  Cloud,
  Users,
  BarChart3,
  History,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";

import DataTable from "../../components/table/DataTable";

// ---- mock data ---------------------------------------------------------

const statsRow1 = [
  { label: "Total Notifications", value: "1,284", delta: "+12%", deltaTone: "text-emerald-600", icon: Zap, iconTone: "text-indigo-500" },
  { label: "Sent Today", value: "58", delta: "+5%", deltaTone: "text-emerald-600", icon: CalendarCheck, iconTone: "text-gray-400" },
  { label: "Scheduled", value: "16", delta: "Active Queue", deltaTone: "text-gray-400", icon: Clock, iconTone: "text-amber-500" },
  { label: "Success Rate", value: "98.9%", delta: "+0.2%", deltaTone: "text-emerald-600", icon: CheckCircle2, iconTone: "text-emerald-500" },
];

const statsRow2 = [
  { label: "Open Rate", value: "42.6%", icon: Mail, iconTone: "text-gray-400", progress: 43, progressTone: "bg-indigo-500" },
  { label: "Click-Through (CTR)", value: "18.4%", delta: "-1.2%", deltaTone: "text-red-500", icon: Target, iconTone: "text-gray-400" },
  { label: "Failed Delivery", value: "1.1%", delta: "System Latency", deltaTone: "text-gray-400", icon: AlertCircle, iconTone: "text-red-500" },
  { label: "Drafts", value: "9", delta: "Requires Review", deltaTone: "text-gray-400", icon: FileEdit, iconTone: "text-gray-400" },
];

const perfData = [
  { v: 35, active: false },
  { v: 55, active: false },
  { v: 65, active: false },
  { v: 95, active: true },
  { v: 50, active: false },
  { v: 62, active: false },
  { v: 48, active: false },
];

const campaigns = [
  {
    id: "c1",
    pnId: "#PN-9842",
    title: "New Year Countdown",
    meta: "Sent: 31 Dec, 23:55",
    audience: "ALL_USERS",
    status: "Sent",
    delivered: "412,042",
    ctr: "22.4%",
  },
  {
    id: "c2",
    pnId: "#PN-9843",
    title: "RJ Verified Perks",
    meta: "Scheduled: 15 Jan, 09:00",
    audience: "RJ_ONLY",
    status: "Scheduled",
    delivered: "–",
    ctr: "–",
  },
];

const activityFeed = [
  {
    dot: "bg-indigo-500",
    title: "New Year Campaign",
    detail: "Admin Rahul scheduled for Jan 1st",
    time: "10 mins ago",
  },
  {
    dot: "bg-amber-500",
    title: "Export Initiated",
    detail: "Sneha exported analytics report (CSV)",
    time: "2 hours ago",
  },
  {
    dot: "bg-amber-500",
    title: "Segment Created",
    detail: "Vikram created 'High Value Users'",
    time: "Yesterday",
  },
];

const statusPill = {
  Sent: "bg-emerald-50 text-emerald-600",
  Scheduled: "bg-sky-50 text-sky-600",
};
const statusDot = {
  Sent: "bg-emerald-500",
  Scheduled: "bg-sky-500",
};

// ---- small building blocks ---------------------------------------------

function StatCard({ card }) {
  const Icon = card.icon;
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">{card.label}</p>
        <Icon size={16} className={card.iconTone} />
      </div>
      <div className="flex items-baseline gap-2 mt-1.5">
        <p className="text-xl font-bold text-gray-900">{card.value}</p>
        {card.delta && <span className={`text-[11px] font-medium ${card.deltaTone}`}>{card.delta}</span>}
      </div>
      {card.progress != null && (
        <div className="h-1.5 w-full bg-gray-100 rounded-full mt-2 overflow-hidden">
          <div className={`h-full rounded-full ${card.progressTone}`} style={{ width: `${card.progress}%` }} />
        </div>
      )}
    </div>
  );
}

function CollapsibleSection({ title, defaultOpen, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-gray-100 pt-3 mt-3 first:border-0 first:pt-0 first:mt-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full text-sm font-medium text-gray-700"
      >
        {title}
        {open ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

function Donut({ pct, size = 64, stroke = 7, color }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <svg width={size} height={size} className="-rotate-90 shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#E5E7EB" strokeWidth={stroke} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color}
        strokeWidth={stroke}
        fill="none"
        strokeDasharray={c}
        strokeDashoffset={offset}
        strokeLinecap="round"
      />
      <text
        x="50%"
        y="50%"
        transform={`rotate(90 ${size / 2} ${size / 2})`}
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-gray-900 font-semibold"
        style={{ fontSize: 13 }}
      >
        {pct}%
      </text>
    </svg>
  );
}

// ---- main component ------------------------------------------------------

export default function PushNotifications() {
  const [previewMode, setPreviewMode] = useState("phone");
  const [trendRange, setTrendRange] = useState("Daily");
  const [platforms, setPlatforms] = useState({ ios: true, android: true });

  const campaignColumns = [
    {
      key: "pnId",
      label: "ID",
      width: "90px",
      render: (row) => <span className="text-sm font-medium text-gray-700">{row.pnId}</span>,
    },
    {
      key: "title",
      label: "Title",
      render: (row) => (
        <div>
          <p className="text-sm font-semibold text-gray-900">{row.title}</p>
          <p className="text-[11px] text-gray-400">{row.meta}</p>
        </div>
      ),
    },
    {
      key: "audience",
      label: "Audience",
      width: "110px",
      render: (row) => (
        <span className="text-[11px] font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded-md">
          {row.audience}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      width: "110px",
      render: (row) => (
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-1 rounded-full ${statusPill[row.status]}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${statusDot[row.status]}`} />
          {row.status}
        </span>
      ),
    },
    {
      key: "delivered",
      label: "Delivered",
      width: "90px",
      render: (row) => <span className="text-sm text-gray-700">{row.delivered}</span>,
    },
    {
      key: "ctr",
      label: "CTR",
      width: "70px",
      render: (row) => (
        <span className={`text-sm font-medium ${row.ctr !== "–" ? "text-emerald-600" : "text-gray-400"}`}>
          {row.ctr}
        </span>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#f4f5fa] text-gray-900 p-6 font-sans">
      {/* header */}
      <div className="flex items-start justify-between flex-wrap gap-3 mb-5">
        <div>
          <p className="text-xs text-gray-400">
            Dashboard &gt; Notifications &gt;{" "}
            <span className="text-indigo-600 font-medium">Push Notifications</span>
          </p>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">Push Notifications</h1>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 text-sm text-gray-700 bg-white border border-gray-200 px-3.5 py-2 rounded-lg hover:bg-gray-50">
            <Download size={14} /> Export
          </button>
          <button className="flex items-center gap-1.5 text-sm text-gray-700 bg-white border border-gray-200 px-3.5 py-2 rounded-lg hover:bg-gray-50">
            <CalendarClock size={14} /> Schedule
          </button>
          <button className="flex items-center gap-1.5 text-sm text-white bg-indigo-600 px-3.5 py-2 rounded-lg hover:bg-indigo-500">
            <Send size={14} /> Create Campaign
          </button>
        </div>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
        {statsRow1.map((c) => <StatCard key={c.label} card={c} />)}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {statsRow2.map((c) => <StatCard key={c.label} card={c} />)}
      </div>

      {/* composer + live preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center">
              <ImageIcon size={16} />
            </span>
            <h3 className="text-sm font-semibold text-gray-900">Notification Composer</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600">Notification Title</label>
              <input
                placeholder="e.g. Weekly Rewards are here!"
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Deep Link URL</label>
              <input
                placeholder="lokalfrnd://rewards/weekly"
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="text-xs font-medium text-gray-600">Message Content</label>
            <textarea
              rows={4}
              placeholder="Write your notification message..."
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div>
              <label className="text-xs font-medium text-gray-600">Audience Segment</label>
              <select className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
                <option>All Users</option>
                <option>RJ Only</option>
                <option>Premium Users</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Platform</label>
              <div className="flex gap-2 mt-1">
                {["ios", "android"].map((p) => (
                  <button
                    key={p}
                    onClick={() => setPlatforms((prev) => ({ ...prev, [p]: !prev[p] }))}
                    className={`flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border transition-colors ${
                      platforms[p]
                        ? "bg-indigo-600 border-indigo-600 text-white"
                        : "bg-white border-gray-200 text-gray-500"
                    }`}
                  >
                    <span
                      className={`h-3.5 w-3.5 rounded flex items-center justify-center text-[9px] ${
                        platforms[p] ? "bg-white text-indigo-600" : "border border-gray-300"
                      }`}
                    >
                      {platforms[p] && "✓"}
                    </span>
                    {p === "ios" ? "iOS" : "Android"}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Image (Optional)</label>
              <button className="mt-1 w-full flex items-center justify-center gap-1.5 text-xs font-medium text-gray-500 border border-dashed border-gray-300 rounded-lg py-2 hover:bg-gray-50">
                <Cloud size={14} /> Upload Media
              </button>
            </div>
          </div>
        </div>

        {/* live preview */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">Live Preview</h3>
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setPreviewMode("phone")}
                className={`h-6 w-6 flex items-center justify-center rounded-md ${
                  previewMode === "phone" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-400"
                }`}
              >
                <Smartphone size={13} />
              </button>
              <button
                onClick={() => setPreviewMode("tablet")}
                className={`h-6 w-6 flex items-center justify-center rounded-md ${
                  previewMode === "tablet" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-400"
                }`}
              >
                <Tablet size={13} />
              </button>
            </div>
          </div>

          <div className="flex items-end justify-center gap-3">
            {/* phone 1: notification banner */}
            <div className="w-28 h-56 rounded-2xl bg-gradient-to-br from-indigo-900 via-purple-800 to-indigo-950 p-1.5 shrink-0">
              <div className="h-full w-full rounded-xl overflow-hidden relative">
                <div className="bg-white/95 rounded-lg mx-1.5 mt-3 p-2">
                  <p className="text-[8px] font-semibold text-indigo-600">LOKALFRND</p>
                  <p className="text-[9px] font-bold text-gray-900 leading-tight mt-0.5">Weekly Rewards!</p>
                  <p className="text-[7px] text-gray-500 leading-tight mt-0.5">
                    Your rewards are waiting, T...
                  </p>
                </div>
              </div>
            </div>

            {/* phone 2: app home mock */}
            <div className="w-28 h-56 rounded-2xl bg-gray-900 p-1.5 shrink-0">
              <div className="h-full w-full rounded-xl bg-gray-50 overflow-hidden flex flex-col">
                <div className="bg-indigo-600 px-2 py-1.5">
                  <p className="text-[8px] font-semibold text-white">LokalFrnd</p>
                  <p className="text-[7px] text-white/70">New Campaign</p>
                </div>
                <div className="grid grid-cols-3 gap-1 p-2 flex-1">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="h-4 w-4 rounded bg-indigo-100" />
                  ))}
                </div>
                <div className="bg-white border-t border-gray-200 py-1 text-center">
                  <p className="text-[7px] text-gray-400">Post</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* audience targeting + performance trends */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-gray-400" />
              <h3 className="text-sm font-semibold text-gray-900">Audience Targeting</h3>
            </div>
            <span className="text-[10px] font-medium bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md whitespace-nowrap">
              ESTIMATED: 450K
            </span>
          </div>

          <CollapsibleSection title="Demographics" defaultOpen>
            <div className="grid grid-cols-2 gap-2">
              {["Male", "Female", "18-25", "26-35"].map((opt) => (
                <label key={opt} className="flex items-center gap-2 text-xs text-gray-600">
                  <input type="checkbox" className="h-3.5 w-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  {opt}
                </label>
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Location">
            <p className="text-xs text-gray-400">No filters applied</p>
          </CollapsibleSection>

          <CollapsibleSection title="User Activity">
            <p className="text-xs text-gray-400">No filters applied</p>
          </CollapsibleSection>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BarChart3 size={16} className="text-orange-400" />
              <h3 className="text-sm font-semibold text-gray-900">Performance Trends</h3>
            </div>
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
              {["Daily", "Weekly"].map((r) => (
                <button
                  key={r}
                  onClick={() => setTrendRange(r)}
                  className={`text-xs font-medium px-2.5 py-1 rounded-md ${
                    trendRange === r ? "bg-white text-gray-900 shadow-sm" : "text-gray-400"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={perfData} barCategoryGap="30%">
                <Bar dataKey="v" radius={[3, 3, 0, 0]}>
                  {perfData.map((d, i) => (
                    <Cell key={i} fill={d.active ? "#4F46E5" : "#C7CBF7"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center gap-8 mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <Donut pct={78} color="#4F46E5" />
              <div>
                <p className="text-[10px] tracking-wide text-gray-400">OPEN DELIVERY</p>
                <p className="text-sm font-bold text-gray-900">342.5k</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Donut pct={22} color="#1E293B" />
              <div>
                <p className="text-[10px] tracking-wide text-gray-400">UNIQUE CLICKS</p>
                <p className="text-sm font-bold text-gray-900">98.2k</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* campaign history + activity feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-900">Campaign History</h3>
            <div className="flex items-center gap-2">
              <button className="text-xs font-medium text-gray-600 bg-white border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50">
                Filter
              </button>
              <button className="text-xs font-medium text-indigo-600 hover:text-indigo-700">View All</button>
            </div>
          </div>
          <DataTable columns={campaignColumns} data={campaigns} rowKey="id" emptyMessage="No campaigns yet" />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <History size={16} className="text-gray-400" />
            <h3 className="text-sm font-semibold text-gray-900">Activity Feed</h3>
          </div>
          <div className="space-y-4">
            {activityFeed.map((a, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <span className={`h-2 w-2 rounded-full mt-1.5 shrink-0 ${a.dot}`} />
                <div>
                  <p className="text-sm font-semibold text-gray-900">{a.title}</p>
                  <p className="text-[11px] text-gray-400">{a.detail}</p>
                  <p className="text-[10px] text-gray-300 mt-0.5">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}