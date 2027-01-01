import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { getAllPages } from "../../api/ReportApi";
import { getLiveCalls } from "../../api/CallsApi";

import {
  Users,
  Wifi,
  Phone,
  Video,
  MessageSquare,
  UserPlus,
  Clock,
  Wallet,
  RefreshCw,
  SlidersHorizontal,
  Smartphone,
  MapPin,
  Wifi as WifiIcon,
  LogIn,
  Send,
  WalletCards,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import TableSearch from "../../components/table/TableSearch";

// ---- mock data ---------------------------------------------------------

const statCards = [
  {
    label: "Active Users",
    value: "—",
    delta: null,
    deltaTone: "up",
    icon: Users,
    iconTone: "purple",
    spark: [],
  },
  {
    label: "Online IQs",
    value: "—",
    delta: null,
    icon: Wifi,
    iconTone: "blue",
    footer: "Live Now",
  },
  {
    label: "Voice Calls",
    value: "—",
    delta: null,
    deltaTone: "up",
    icon: Phone,
    iconTone: "orange",
    spark: [],
  },
  {
    label: "Video Calls",
    value: "—",
    delta: null,
    icon: Video,
    iconTone: "pink",
    spark: [],
  },
  {
    label: "Chat Sessions",
    value: "—",
    delta: null,
    icon: MessageSquare,
    iconTone: "cyan",
    footer: "Peak: 2,450 (10:00)",
  },
  {
    label: "New Users Today",
    value: "—",
    delta: null,
    icon: UserPlus,
    iconTone: "green",
  },
  {
    label: "Avg Session",
    value: "—",
    delta: null,
    icon: Clock,
    iconTone: "yellow",
    footer: "Steady today",
  },
  {
    label: "Average Revenue",
    value: "—",
    delta: null,
    icon: Wallet,
    iconTone: "emerald",
    highlight: true,
  },
];

const iconToneMap = {
  purple: "bg-violet-500/15 text-violet-400",
  blue: "bg-sky-500/15 text-sky-400",
  orange: "bg-orange-500/15 text-orange-400",
  pink: "bg-pink-500/15 text-pink-400",
  cyan: "bg-cyan-500/15 text-cyan-400",
  green: "bg-green-500/15 text-green-400",
  yellow: "bg-yellow-500/15 text-yellow-400",
  emerald: "bg-emerald-500/15 text-emerald-400",
};

// Each row now carries its own "detail" object — this is the data the
// right-hand profile card renders once you click that row. In a real
// app this would come from the API response for that user (or a
// separate `GET /users/:id` call fired on click) instead of being
// baked into the table row.

const activityColorMap = {
  orange: "bg-orange-500/15 text-orange-400",
  pink: "bg-pink-500/15 text-pink-400",
  blue: "bg-sky-500/15 text-sky-400",
  cyan: "bg-cyan-500/15 text-cyan-400",
  gray: "bg-slate-500/15 text-slate-400",
};


const feedToneMap = {
  sky: "bg-sky-500/15 text-sky-400",
  yellow: "bg-yellow-500/15 text-yellow-400",
  green: "bg-green-500/15 text-green-400",
  red: "bg-red-500/15 text-red-400",
  slate: "bg-slate-500/15 text-slate-400",
};

// ---- small building blocks ---------------------------------------------

function StatCard({ card }) {
  const Icon = card.icon;
  return (
    <div
      className={`relative rounded-2xl p-4 border ${
        card.highlight
          ? "bg-emerald-500/10 border-emerald-500/40"
          : "bg-[#1a1d29] border-white/5"
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`h-9 w-9 rounded-xl flex items-center justify-center ${iconToneMap[card.iconTone]}`}
        >
          <Icon size={18} />
        </span>
        {card.delta && (
          <span
            className={`text-xs font-medium px-1.5 py-0.5 rounded-md ${
              card.deltaTone === "up"
                ? "text-green-400 bg-green-500/10"
                : "text-red-400 bg-red-500/10"
            }`}
          >
            {card.delta}
          </span>
        )}
      </div>
      <div className="mt-3">
        <p
          className={`text-2xl font-semibold ${
            card.highlight ? "text-emerald-400" : "text-white"
          }`}
        >
          {card.value}
        </p>
        <p className="text-xs text-slate-400 mt-0.5">{card.label}</p>
      </div>
      {card.spark && (
        <div className="h-8 mt-2 -mx-1">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={card.spark}>
              <Line
                type="monotone"
                dataKey="v"
                stroke="currentColor"
                className={
                  card.deltaTone === "up" ? "text-green-400" : "text-pink-400"
                }
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      {card.footer && (
        <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block" />
          {card.footer}
        </p>
      )}
    </div>
  );
}

function StatusDot({ status }) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className={`h-2 w-2 rounded-full ${
          status === "live" ? "bg-green-400" : "bg-yellow-400"
        }`}
      />
      <span
        className={`text-xs font-medium ${
          status === "live" ? "text-green-500" : "text-yellow-600"
        }`}
      >
        {status === "live" ? "Live" : "Idle"}
      </span>
    </span>
  );
}

// ---- main component ------------------------------------------------------

export default function ActiveUsers() {
  const [online, setOnline] = useState([]);
  const [calls, setCalls] = useState([]);
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    const load = async () => {
      const api = `${process.env.REACT_APP_API}/api`;
      try {
        const [list, live, recent] = await Promise.all([
          getAllPages("users", "users", { onlineOnly: true }),
          getLiveCalls(),
          axios.get(`${api}/activity/feed`, { params: { limit: 10 } }),
        ]);
        setOnline(list);
        setCalls(live.calls);
        setActivity(recent.data.data);
      } catch (e) {
        toast.error(e.response?.data?.message || e.message, { id: "active-users" });
      }
    };
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, []);

  const clock = (v) => `${Math.floor(v / 60)}m ${v % 60}s`;
  const users = online.map((u) => {
    const call = calls.find((c) => String(c.caller.userId) === u.id || String(c.receiver.userId) === u.id);
    return {
      id: u.id, name: u.fullName, location: [u.city, u.state].filter(Boolean).join(", ") || "—",
      avatar: u.avatarUrl || "", status: "live",
      activity: call ? (call.callType === "video" ? "Video Call" : "Voice Call") : "Online",
      activityTone: "orange", duration: call ? clock(call.durationSecs) : "—", durationSeconds: call?.durationSecs || 0,
      wallet: `₹${Number(u.wallet?.balance || 0).toLocaleString("en-IN")}`, walletValue: Number(u.wallet?.balance || 0),
      detail: {
        userId: u.displayCode, tier: u.subscription || "Free", activeTag: call ? "In a call" : "Online",
        sessionWith: call ? (String(call.caller.userId) === u.id ? call.receiver.name : call.caller.name) : "—",
        rate: "—", billing: "—", device: "—", ip: "—", loginTime: "—",
        detailLocation: [u.city, u.state].filter(Boolean).join(", ") || "—",
      },
    };
  });
  const feed = activity.map((a) => ({
    icon: LogIn, tone: "sky", title: a.activityType, detail: a.user.fullName,
    time: new Date(a.createdAt).toLocaleTimeString("en-IN"),
  }));
  const inCall = users.filter((u) => u.activity !== "Online").length;
  const liveValues = { "Active Users": users.length, "Voice Calls": calls.filter((c) => c.callType === "audio").length, "Video Calls": calls.filter((c) => c.callType === "video").length, "In Call": inCall };

  // ---- table state: search / sort / paginate / select -------------------
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortDirection, setSortDirection] = useState("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);

  // ---- which user's details show in the right-hand card -----------------
  // Defaults to the first user so the card isn't empty on first load,
  // then swaps to whoever gets clicked in the table.
  const [activeUserId, setActiveUserId] = useState(null);
  const activeUser = users.find((u) => u.id === activeUserId) || users[0] || {
    name: "No online users", avatar: "", location: "—", status: "", activity: "", activityTone: "orange",
    duration: "—", wallet: "—", detail: {},
  };

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    let rows = !term
      ? users
      : users.filter(
          (u) =>
            u.name.toLowerCase().includes(term) ||
            u.location.toLowerCase().includes(term) ||
            u.activity.toLowerCase().includes(term)
        );

    if (sortBy) {
      const dir = sortDirection === "asc" ? 1 : -1;
      rows = [...rows].sort((a, b) => {
        if (sortBy === "duration") return (a.durationSeconds - b.durationSeconds) * dir;
        if (sortBy === "wallet") return (a.walletValue - b.walletValue) * dir;
        if (sortBy === "profile") return a.name.localeCompare(b.name) * dir;
        return 0;
      });
    }
    return rows;
  }, [search, sortBy, sortDirection, users]);

  const totalItems = filteredUsers.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedUsers = filteredUsers.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  // Columns are declared inside the component (not hoisted) specifically
  // so `render` can read `activeUserId` and highlight whichever row is
  // currently driving the detail card, without touching DataTable's own
  // internals.
  const columns = [
    {
      key: "status",
      label: "Status",
      width: "90px",
      render: (row) => <StatusDot status={row.status} />,
    },
    {
      key: "profile",
      label: "Profile",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <img
            src={row.avatar}
            alt={row.name}
            className={`h-8 w-8 rounded-full object-cover ${
              row.id === activeUserId ? "ring-2 ring-indigo-500" : ""
            }`}
          />
          <div>
            <p
              className={`text-sm leading-tight ${
                row.id === activeUserId
                  ? "text-indigo-600 font-semibold"
                  : "text-gray-800"
              }`}
            >
              {row.name}
            </p>
            <p className="text-[11px] text-gray-400">{row.location}</p>
          </div>
        </div>
      ),
    },
    {
      key: "activity",
      label: "Activity",
      render: (row) => (
        <span
          className={`text-xs px-2 py-1 rounded-md ${activityColorMap[row.activityTone]}`}
        >
          {row.activity}
        </span>
      ),
    },
    {
      key: "duration",
      label: "Duration",
      sortable: true,
      render: (row) => row.duration,
    },
    {
      key: "wallet",
      label: "Wallet",
      sortable: true,
      render: (row) => row.wallet,
    },
  ];

  const handleSortChange = (key, direction) => {
    setSortBy(key);
    setSortDirection(direction);
  };

  // Session/activity line in the detail card adapts to what the user is
  // actually doing rather than always assuming a call.
  const sessionTitle = activeUser.activity.includes("Call")
    ? "Live Call Session"
    : activeUser.activity === "Chatting"
    ? "Live Chat Session"
    : "Current Activity";

  return (
    <div className="min-h-screen bg-[#0e1017] text-slate-200 p-6 font-sans">
      {/* header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-white">Active Users</h1>
          <p className="text-xs text-slate-500 mt-1">
            Dashboard &gt; Live Monitoring &gt; Active Users
          </p>
          <p className="text-sm text-slate-400 mt-2">
            View all users currently online, monitor live sessions, ongoing calls, and
            perform real-time actions.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" defaultChecked className="sr-only peer" />
            <div className="w-10 h-5 bg-slate-700 rounded-full peer peer-checked:bg-emerald-500 transition-colors" />
            <div className="absolute left-0.5 top-0.5 h-4 w-4 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
          </label>
          <button data-unwired className="flex items-center gap-1.5 text-sm text-slate-300 bg-[#1a1d29] px-3 py-2 rounded-lg border border-white/5 hover:bg-[#22273a] transition-colors">
            <RefreshCw size={14} /> Refresh Now
          </button>
          <button data-unwired className="flex items-center gap-1.5 text-sm text-white bg-violet-600 px-3 py-2 rounded-lg hover:bg-violet-500 transition-colors">
            <SlidersHorizontal size={14} /> Advanced Filters
          </button>
        </div>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3 mb-6">
        {statCards.map((c) => ({ ...c, value: liveValues[c.label] ?? "—" })).map((c) => (
          <StatCard key={c.label} card={c} />
        ))}
      </div>

      {/* content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* table */}
        <div className="lg:col-span-2 bg-[#1a1d29] rounded-2xl border border-white/5 p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-white">
              Live Users Connection Table
            </h2>
            <span className="text-[11px] text-slate-500">Last Updated: 2s ago</span>
          </div>

          <TableSearch
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by name, location or activity..."
            className="mb-3"
          />

          <DataTable
            columns={columns}
            data={pagedUsers}
            rowKey="id"
            selectable
            selectedRows={selectedRows}
            onSelectRows={setSelectedRows}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSortChange={handleSortChange}
            onRowClick={(row) => setActiveUserId(row.id)}
            emptyMessage="No active users match your search"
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

        {/* right column */}
        <div className="flex flex-col gap-4">
          {/* activity feed */}
          <div className="bg-[#1a1d29] rounded-2xl border border-white/5 p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-white">Live Activity Feed</h2>
              <span className="text-[10px] font-medium text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
                REAL TIME
              </span>
            </div>
            <div className="space-y-3">
              {feed.map((f, i) => {
                const Icon = f.icon;
                return (
                  <div key={i} className="flex items-start gap-2.5">
                    <span
                      className={`h-7 w-7 shrink-0 rounded-lg flex items-center justify-center ${feedToneMap[f.tone]}`}
                    >
                      <Icon size={14} />
                    </span>
                    <div className="flex-1">
                      <p className="text-xs font-medium text-slate-100">{f.title}</p>
                      <p className="text-[11px] text-slate-500 leading-snug">{f.detail}</p>
                    </div>
                    <span className="text-[10px] text-slate-600 whitespace-nowrap">
                      {f.time}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* selected user card — driven entirely by activeUser, set on row click */}
          <div className="rounded-2xl p-4 bg-gradient-to-br from-violet-600 to-indigo-700 text-white relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src={activeUser.avatar}
                  alt={activeUser.name}
                  className="h-9 w-9 rounded-full border-2 border-white/30"
                />
                <div>
                  <p className="text-sm font-semibold leading-tight">{activeUser.name}</p>
                  <p className="text-[11px] text-white/70">
                    User ID: {activeUser.detail.userId}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-3">
              <span className="text-[10px] font-semibold bg-yellow-400/90 text-yellow-900 px-2 py-0.5 rounded-full">
                {activeUser.detail.tier}
              </span>
              <span className="text-[10px] font-semibold bg-emerald-400/90 text-emerald-900 px-2 py-0.5 rounded-full">
                {activeUser.detail.activeTag}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-y-2 gap-x-3 mt-4 text-[11px]">
              <p className="flex items-center gap-1.5 text-white/80">
                <Smartphone size={12} /> {activeUser.detail.device}
              </p>
              <p className="flex items-center gap-1.5 text-white/80">
                <WifiIcon size={12} /> {activeUser.detail.ip}
              </p>
              <p className="flex items-center gap-1.5 text-white/80">
                <MapPin size={12} /> {activeUser.detail.detailLocation}
              </p>
              <p className="flex items-center gap-1.5 text-white/80">
                <Clock size={12} /> Login: {activeUser.detail.loginTime}
              </p>
            </div>

            <div className="mt-4 bg-white/10 rounded-xl p-3">
              <p className="text-[10px] uppercase tracking-wide text-white/60 mb-1">
                {sessionTitle}
              </p>
              <p className="text-xs">
                {activeUser.detail.sessionWith
                  ? activeUser.activity === "Chatting"
                    ? <>Chatting with <span className="font-medium">{activeUser.detail.sessionWith}</span></>
                    : <>Connected to <span className="font-medium">{activeUser.detail.sessionWith}</span></>
                  : `Currently ${activeUser.activity.toLowerCase()}`}
              </p>
              <div className="flex items-center justify-between mt-1 text-[11px] text-white/80">
                <span>Session Rate: {activeUser.detail.rate ?? "—"}</span>
                <span>Total Billing: {activeUser.detail.billing}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-3">
              <button data-unwired className="flex items-center justify-center gap-1.5 text-xs font-medium bg-white/15 hover:bg-white/25 transition-colors rounded-lg py-2">
                <Send size={13} /> Send Warning
              </button>
              <button data-unwired className="flex items-center justify-center gap-1.5 text-xs font-medium bg-white text-violet-700 hover:bg-white/90 transition-colors rounded-lg py-2">
                <WalletCards size={13} /> Update Wallet
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}