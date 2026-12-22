import React, { useMemo, useState } from "react";
import {
  Phone,
  Mic,
  Video,
  Users,
  Clock,
  Wallet,
  Star,
  BarChart3,
  RefreshCw,
  SlidersHorizontal,
  ChevronDown,
  MoreVertical,
  SignalHigh,
  TriangleAlert,
  Smartphone,
  Wifi,
  CheckCircle2,
  LogIn,
  PhoneOff,
  Download,
  Gauge,
  Radio,
  Cpu,
  Activity,
} from "lucide-react";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";

// ---- mock data ---------------------------------------------------------

const statCardsRow1 = [
  {
    label: "ACTIVE CALLS",
    value: "2,845",
    delta: "+12%",
    icon: Phone,
    iconTone: "bg-indigo-100 text-indigo-600",
  },
  {
    label: "ACTIVE VOICE",
    value: "1,965",
    icon: Mic,
    iconTone: "bg-gray-100 text-gray-500",
  },
  {
    label: "ACTIVE VIDEO",
    value: "880",
    icon: Video,
    iconTone: "bg-orange-100 text-orange-500",
  },
  {
    label: "CONNECTED USERS",
    value: "5,690",
    icon: Users,
    iconTone: "bg-gray-100 text-gray-500",
  },
];

const statCardsRow2 = [
  {
    label: "AVG DURATION",
    value: "18m 42s",
    icon: Clock,
    iconTone: "bg-gray-100 text-gray-500",
  },
  {
    label: "LIVE REVENUE",
    value: "₹4,82,300",
    icon: Wallet,
    iconTone: "bg-emerald-100 text-emerald-600",
  },
  {
    label: "QUALITY SCORE",
    value: "4.8",
    valueSuffix: "/ 5",
    icon: Star,
    iconTone: "bg-yellow-100 text-yellow-500",
  },
  {
    label: "PEAK CONCURRENT",
    value: "3,920",
    icon: BarChart3,
    iconTone: "bg-indigo-100 text-indigo-600",
  },
];

// Each call row also carries a `detail` object — this is what drives the
// right-hand "Call Details" panel once you click that row, the same
// click-to-inspect pattern used on the Active Users table.
const calls = [
  {
    id: "c-88241",
    callId: "#C-88241",
    status: "connected",
    user: "Arjun K.",
    rj: "Priya",
    category: "Dating",
    location: "Mumbai",
    userAvatar: "https://i.pravatar.cc/64?img=68",
    rjAvatar: "https://i.pravatar.cc/64?img=47",
    type: "video",
    duration: "22:18",
    revenue: "₹842.00",
    coins: "420 Coins",
    network: "5G",
    networkQuality: "good",
    detail: {
      status: "ACTIVE",
      userTag: "USER (PREMIUM)",
      rjTag: "HOST (TOP RATED)",
      connectedNote: "User Arjun K. connected with Priya",
      connectedAgo: "2s ago",
      latency: "42ms",
      packetLoss: "0.1%",
      device: "iPhone 15 Pro",
      os: "iOS 17.4",
      appVersion: "App v4.2.1",
      timeline: [
        { icon: LogIn, tone: "sky", title: "User Joined", detail: "User Rahul M. joined lobby", time: "5s ago" },
        { icon: CheckCircle2, tone: "green", title: "Call Connected", detail: "Arjun K. connected with Priya", time: "2s ago" },
      ],
    },
  },
  {
    id: "c-88240",
    callId: "#C-88240",
    status: "reconnecting",
    user: "Samir V.",
    rj: "Sneha",
    category: "Career",
    location: "Delhi",
    userAvatar: "https://i.pravatar.cc/64?img=13",
    rjAvatar: "https://i.pravatar.cc/64?img=25",
    type: "voice",
    duration: "10:01",
    revenue: "₹110.00",
    coins: "55 Coins",
    network: "POOR",
    networkQuality: "poor",
    detail: {
      status: "RECONNECTING",
      userTag: "USER",
      rjTag: "HOST",
      connectedNote: "Attempting to restore Samir V.'s connection to Sneha",
      connectedAgo: "11s ago",
      latency: "310ms",
      packetLoss: "6.4%",
      device: "Redmi Note 12",
      os: "Android 13",
      appVersion: "App v4.2.1",
      timeline: [
        { icon: LogIn, tone: "sky", title: "User Joined", detail: "User Samir V. joined lobby", time: "10m ago" },
        { icon: CheckCircle2, tone: "green", title: "Call Connected", detail: "Samir V. connected with Sneha", time: "9m ago" },
        { icon: TriangleAlert, tone: "orange", title: "Connection Unstable", detail: "Packet loss spike detected", time: "11s ago" },
      ],
    },
  },
  {
    id: "c-88239",
    callId: "#C-88239",
    status: "connected",
    user: "Rohit T.",
    rj: "Meera",
    category: "Language",
    location: "Bangalore",
    userAvatar: "https://i.pravatar.cc/64?img=33",
    rjAvatar: "https://i.pravatar.cc/64?img=29",
    type: "voice",
    duration: "31:07",
    revenue: "₹560.00",
    coins: "210 Coins",
    network: "4G",
    networkQuality: "good",
    detail: {
      status: "ACTIVE",
      userTag: "USER",
      rjTag: "HOST (TOP RATED)",
      connectedNote: "User Rohit T. connected with Meera",
      connectedAgo: "31m ago",
      latency: "58ms",
      packetLoss: "0.3%",
      device: "Pixel 8",
      os: "Android 14",
      appVersion: "App v4.2.1",
      timeline: [
        { icon: LogIn, tone: "sky", title: "User Joined", detail: "User Rohit T. joined lobby", time: "32m ago" },
        { icon: CheckCircle2, tone: "green", title: "Call Connected", detail: "Rohit T. connected with Meera", time: "31m ago" },
      ],
    },
  },
];

const systemStatus = [
  { label: "WEBSOCKET STATUS", value: "Healthy", pct: 96, tone: "bg-emerald-500", icon: Radio },
  { label: "TURN/STUN SERVERS", value: "Stable", pct: 90, tone: "bg-teal-500", icon: Activity },
  { label: "API LATENCY", value: "Elevated", pct: 62, tone: "bg-orange-500", icon: Gauge },
  { label: "CPU USAGE (NODE)", value: "Normal", pct: 44, tone: "bg-emerald-500", icon: Cpu },
];

const filterDefs = [
  { key: "callType", label: "CALL TYPE", placeholder: "All Types", options: ["Voice", "Video"] },
  { key: "status", label: "STATUS", placeholder: "All Statuses", options: ["Connected", "Reconnecting"] },
  { key: "category", label: "CATEGORY", placeholder: "All Categories", options: ["Dating", "Career", "Language"] },
  { key: "network", label: "NETWORK", placeholder: "All Networks", options: ["5G", "4G", "Poor"] },
];

// ---- small building blocks ---------------------------------------------

function StatCard({ card }) {
  const Icon = card.icon;
  return (
    <div className="relative bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <span className={`h-9 w-9 rounded-full flex items-center justify-center ${card.iconTone}`}>
          <Icon size={17} />
        </span>
        {card.delta && (
          <span className="text-[11px] font-semibold text-emerald-600">{card.delta}</span>
        )}
      </div>
      <p className="text-[11px] font-medium tracking-wide text-gray-400 mt-3">{card.label}</p>
      <p className="text-xl font-semibold text-gray-900 mt-0.5">
        {card.value}
        {card.valueSuffix && (
          <span className="text-sm font-medium text-gray-400 ml-1">{card.valueSuffix}</span>
        )}
      </p>
    </div>
  );
}

function StatusPill({ status }) {
  const isConnected = status === "connected";
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${isConnected ? "bg-emerald-500" : "bg-orange-500"}`} />
      <span className={`text-[11px] font-semibold tracking-wide ${isConnected ? "text-emerald-600" : "text-orange-500"}`}>
        {isConnected ? "CONNECTED" : "RECONNECTING"}
      </span>
    </span>
  );
}

function TypeBadge({ type }) {
  const isVideo = type === "video";
  const Icon = isVideo ? Video : Mic;
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md ${
        isVideo ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-600"
      }`}
    >
      <Icon size={12} /> {isVideo ? "VIDEO" : "VOICE"}
    </span>
  );
}

function NetworkBadge({ network, quality }) {
  const isPoor = quality === "poor";
  const Icon = isPoor ? TriangleAlert : SignalHigh;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${isPoor ? "text-red-500" : "text-teal-600"}`}>
      <Icon size={13} /> {network}
    </span>
  );
}

function FilterSelect({ def }) {
  return (
    <div className="flex-1 min-w-[140px]">
      <p className="text-[10px] font-medium tracking-wide text-gray-400 mb-1">{def.label}</p>
      <div className="relative">
        <select
          defaultValue=""
          className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-8 text-sm text-gray-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
        >
          <option value="">{def.placeholder}</option>
          {def.options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
      </div>
    </div>
  );
}

function TelemetryBox({ label, value, tone }) {
  return (
    <div className="bg-white/10 rounded-xl p-3 flex-1">
      <p className="text-[10px] uppercase tracking-wide text-white/60">{label}</p>
      <p className={`text-lg font-semibold ${tone}`}>{value}</p>
    </div>
  );
}

// ---- main component ------------------------------------------------------

export default function ActiveCalls() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);
  const [sortBy, setSortBy] = useState(null);
  const [sortDirection, setSortDirection] = useState("asc");

  const [activeCallId, setActiveCallId] = useState(calls[0].id);
  const activeCall = useMemo(
    () => calls.find((c) => c.id === activeCallId) ?? calls[0],
    [activeCallId]
  );

  const sortedCalls = useMemo(() => {
    if (!sortBy) return calls;
    const dir = sortDirection === "asc" ? 1 : -1;
    return [...calls].sort((a, b) => {
      if (sortBy === "userRj") return a.user.localeCompare(b.user) * dir;
      return 0;
    });
  }, [sortBy, sortDirection]);

  const totalItems = sortedCalls.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedCalls = sortedCalls.slice((safePage - 1) * pageSize, safePage * pageSize);

  const columns = [
    {
      key: "status",
      label: "Status",
      width: "120px",
      render: (row) => <StatusPill status={row.status} />,
    },
    {
      key: "callId",
      label: "Call ID",
      width: "90px",
      render: (row) => (
        <span className={`text-sm font-semibold ${row.id === activeCallId ? "text-indigo-600" : "text-gray-800"}`}>
          {row.callId}
        </span>
      ),
    },
    {
      key: "userRj",
      label: "User / RJ",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2 shrink-0">
            <img src={row.userAvatar} alt={row.user} className="h-7 w-7 rounded-full ring-2 ring-white object-cover" />
            <img src={row.rjAvatar} alt={row.rj} className="h-7 w-7 rounded-full ring-2 ring-white object-cover" />
          </div>
          <div>
            <p className="text-sm text-gray-800 leading-tight">
              {row.user} <span className="text-gray-400 font-normal">/ RJ</span>
            </p>
            <p className="text-sm font-medium text-gray-800 leading-tight">{row.rj}</p>
            <p className="text-[11px] text-gray-400">{row.category} • {row.location}</p>
          </div>
        </div>
      ),
    },
    {
      key: "type",
      label: "Type",
      width: "90px",
      render: (row) => <TypeBadge type={row.type} />,
    },
    {
      key: "duration",
      label: "Duration",
      width: "90px",
      render: (row) => row.duration,
    },
    {
      key: "revenue",
      label: "Revenue",
      render: (row) => (
        <div>
          <p className="text-emerald-600 font-semibold text-sm">{row.revenue}</p>
          <p className="text-[11px] text-gray-400">{row.coins}</p>
        </div>
      ),
    },
    {
      key: "network",
      label: "Network",
      width: "90px",
      render: (row) => <NetworkBadge network={row.network} quality={row.networkQuality} />,
    },
    {
      key: "actions",
      label: "",
      width: "48px",
      align: "center",
      render: () => (
        <button className="text-gray-400 hover:text-gray-600">
          <MoreVertical size={16} />
        </button>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#f4f5fa] text-gray-900 p-6 font-sans">
      {/* header */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <p className="text-xs text-gray-400">
            Dashboard / Live Monitoring /{" "}
            <span className="text-indigo-600 font-medium">Active Calls</span>
          </p>
          <h1 className="text-xl font-semibold text-gray-900 mt-1">Active Calls Monitoring</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-500">
            <span>Auto Refresh</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:bg-indigo-600 transition-colors" />
              <div className="absolute left-0.5 top-0.5 h-4 w-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
            </label>
            <span className="text-gray-400">Last: 2s ago</span>
          </div>
          <button className="flex items-center gap-1.5 text-sm text-gray-700 bg-white border border-gray-200 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors">
            <RefreshCw size={14} /> Refresh Now
          </button>
          <button className="flex items-center gap-1.5 text-sm text-white bg-indigo-600 px-3 py-2 rounded-lg hover:bg-indigo-500 transition-colors">
            <SlidersHorizontal size={14} /> Advanced Filters
          </button>
        </div>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
        {statCardsRow1.map((c) => <StatCard key={c.label} card={c} />)}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {statCardsRow2.map((c) => <StatCard key={c.label} card={c} />)}
      </div>

      {/* content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {/* left column: filters + table */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <div className="flex flex-wrap gap-3">
              {filterDefs.map((def) => (
                <FilterSelect key={def.key} def={def} />
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <DataTable
              columns={columns}
              data={pagedCalls}
              rowKey="id"
              selectable
              selectedRows={selectedRows}
              onSelectRows={setSelectedRows}
              sortBy={sortBy}
              sortDirection={sortDirection}
              onSortChange={(key, dir) => {
                setSortBy(key);
                setSortDirection(dir);
              }}
              onRowClick={(row) => setActiveCallId(row.id)}
              emptyMessage="No active calls right now"
            />
            <TablePagination
              page={safePage}
              pageSize={pageSize}
              totalItems={totalItems}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          </div>

          {/* system status footer */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {systemStatus.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-gray-400">
                    <Icon size={12} /> {s.label}
                  </div>
                  <p className="text-sm font-semibold text-gray-800 mt-1">{s.value}</p>
                  <div className="h-1.5 w-full bg-gray-100 rounded-full mt-2 overflow-hidden">
                    <div className={`h-full rounded-full ${s.tone}`} style={{ width: `${s.pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* right column: call details panel — driven by activeCall, set on row click */}
        <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
          <div className="bg-indigo-600 text-white px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-white/70">Call {activeCall.callId}</p>
              <p className="text-sm font-semibold">Details</p>
            </div>
            <span className="text-[10px] font-semibold bg-white/20 px-2 py-0.5 rounded-full">
              {activeCall.detail.status}
            </span>
          </div>

          <div className="bg-gradient-to-br from-violet-600 to-indigo-700 text-white p-4">
            {/* participants */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/10 rounded-xl p-3 text-center">
                <img src={activeCall.userAvatar} alt={activeCall.user} className="h-12 w-12 rounded-full mx-auto ring-2 ring-white/30" />
                <p className="text-sm font-semibold mt-2">{activeCall.user}</p>
                <p className="text-[10px] text-white/70">{activeCall.detail.userTag}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-3 text-center">
                <img src={activeCall.rjAvatar} alt={activeCall.rj} className="h-12 w-12 rounded-full mx-auto ring-2 ring-white/30" />
                <p className="text-sm font-semibold mt-2">RJ {activeCall.rj}</p>
                <p className="text-[10px] text-white/70">{activeCall.detail.rjTag}</p>
              </div>
            </div>

            {/* connection status line */}
            <div className="flex items-center gap-2 mt-4 bg-white/10 rounded-xl p-3">
              <CheckCircle2 size={16} className="text-emerald-300 shrink-0" />
              <div className="flex-1">
                <p className="text-xs font-medium">Call Connected</p>
                <p className="text-[11px] text-white/70">{activeCall.detail.connectedNote}</p>
              </div>
              <span className="text-[10px] text-white/60 whitespace-nowrap">{activeCall.detail.connectedAgo}</span>
            </div>

            {/* webrtc telemetry */}
            <p className="text-[10px] uppercase tracking-wide text-white/60 mt-4 mb-1.5">WebRTC Telemetry</p>
            <div className="flex gap-2">
              <TelemetryBox label="Latency" value={activeCall.detail.latency} tone="text-emerald-300" />
              <TelemetryBox label="Packet Loss" value={activeCall.detail.packetLoss} tone="text-emerald-300" />
            </div>

            {/* device info */}
            <div className="flex items-center gap-1.5 text-[11px] text-white/80 mt-3">
              <Smartphone size={12} />
              {activeCall.detail.device} • {activeCall.detail.os} • {activeCall.detail.appVersion}
            </div>

            {/* timeline */}
            <p className="text-[10px] uppercase tracking-wide text-white/60 mt-4 mb-1.5">Call Timeline</p>
            <div className="space-y-2.5">
              {activeCall.detail.timeline.map((t, i) => {
                const Icon = t.icon;
                const toneClass =
                  t.tone === "green" ? "text-emerald-300" : t.tone === "orange" ? "text-orange-300" : "text-sky-300";
                return (
                  <div key={i} className="flex items-start gap-2">
                    <Icon size={14} className={`${toneClass} mt-0.5 shrink-0`} />
                    <div className="flex-1">
                      <p className="text-xs font-medium">{t.title}</p>
                      <p className="text-[11px] text-white/70">{t.detail}</p>
                    </div>
                    <span className="text-[10px] text-white/50 whitespace-nowrap">{t.time}</span>
                  </div>
                );
              })}
            </div>

            {/* actions */}
            <div className="grid grid-cols-1 gap-2 mt-4">
              <button className="flex items-center justify-center gap-1.5 text-xs font-medium bg-red-500 hover:bg-red-600 transition-colors rounded-lg py-2.5">
                <PhoneOff size={13} /> Disconnect Call
              </button>
              <button className="flex items-center justify-center gap-1.5 text-xs font-medium bg-white/15 hover:bg-white/25 transition-colors rounded-lg py-2">
                <Download size={13} /> Download Transcript
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}