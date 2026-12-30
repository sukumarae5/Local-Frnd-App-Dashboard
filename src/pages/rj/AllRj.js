import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import getApiColumns from "../users/apiColumns";
import RjEditModal from "./RjEditModal";
import { getRjInterestMap } from "./rjInterests";
import { Search, Users, Radio, PhoneOff, PhoneCall, Clock } from "lucide-react";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import RjDetailModal from "./RjDetailModal";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to rj.service.js                  */
/* ------------------------------------------------------------------ */

const statCards = [
  { label: "Total RJs", key: "total", badge: null, badgeTone: "text-emerald-600",
    icon: Users, iconBg: "bg-indigo-50", iconColor: "text-indigo-600" },
  { label: "Online", key: "online", badge: "Live", badgeTone: "text-emerald-600", dot: true,
    icon: Radio, iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
  { label: "Offline", key: "offline", badge: null,
    icon: PhoneOff, iconBg: "bg-gray-100", iconColor: "text-gray-500" },
  { label: "Busy", key: "busy", badge: null,
    icon: PhoneCall, iconBg: "bg-amber-50", iconColor: "text-amber-600" },
  { label: "Pending", key: "pending", badge: null, highlighted: true,
    icon: Clock, iconBg: "bg-violet-50", iconColor: "text-violet-600" },
];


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

function FilterSelect({ label, value, options, onChange }) {
  return (
    <label className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 shadow-sm">
      {label}:
      <select className="bg-transparent font-medium text-gray-700 outline-none" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">All</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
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
  { key: "category", label: "Interests", render: (row) => <span className="text-gray-600">{row.category}</span> },
  { key: "language", label: "Language", render: (row) => <span className="text-gray-600">{row.language}</span> },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const API = `${process.env.REACT_APP_API}/api/rj`;
const getList = async (params) => (await axios.get(API, { params })).data.data;
const errorText = (e) => e.response?.data?.message || e.message;

const toRow = (r) => ({
  rawData: r,
  status: r.status,
  id: r.id,
  rjId: r.displayCode,
  name: r.fullName,
  email: r.email || "—",
  avatar: r.fullName?.slice(0, 2).toUpperCase(),
  photo: r.avatarUrl,
  category: r.categories?.join(", ") || "—",
  language: r.languages?.join(", ") || "—",
  online: r.isOnline,
  rating: r.avgRating ?? "—",
  totalCalls: r.totalCallsCount ?? 0,
  monthlyEarnings: "—",
  avgCallDuration: "—",
  completionRate: "—",
  lastCall: "—",
  callTrends: [],
  walletActivities: [],
});

const AllRj = () => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [verification, setVerification] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [list, setList] = useState({ rows: [], total: 0 });
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeRj, setActiveRj] = useState(null);
  const [editing, setEditing] = useState(null);
  const [reload, setReload] = useState(0);
  const [interestMap, setInterestMap] = useState({});
  const [ringsMap, setRingsMap] = useState({});

  useEffect(() => {
    axios.get(`${API}/rings-summary`).then(({ data }) => setRingsMap(data.data)).catch((e) => toast.error(errorText(e)));
  }, [reload]);

  useEffect(() => {
    getRjInterestMap().then(setInterestMap).catch((e) => toast.error(errorText(e)));
  }, [reload]);

  // "Category" shows the RJ's interests
  const rows = list.rows.map((r) => ({ ...r, category: interestMap[r.id]?.join(", ") || "—", rings: ringsMap[r.id] }));
  const ringColumns = [["earned", "Total Rings Earned"], ["inWallet", "Rings In Wallet"], ["converted", "Rings Converted"], ["walletAmount", "Wallet (₹)"]]
    .map(([key, label]) => ({ key, label, render: (row) => <span className="text-gray-700">{row.rings?.[key]?.toLocaleString("en-IN") ?? "—"}</span> }));

  const refresh = () => { setActiveRj(null); setEditing(null); setReload((n) => n + 1); };

  const toggleSuspend = async () => {
    const suspend = activeRj.status !== "suspended";
    let reason;
    if (suspend) {
      reason = window.prompt(`Reason to suspend ${activeRj.name}:`)?.trim();
      if (!reason) return;
    } else if (!window.confirm(`Activate ${activeRj.name}?`)) return;
    try {
      await axios.patch(`${API}/${activeRj.id}/account-status`, { status: suspend ? "suspended" : "active", ...(reason && { reason }) });
      toast.success(suspend ? "RJ suspended" : "RJ activated");
      refresh();
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  useEffect(() => {
    Promise.all([{}, { onlineOnly: true }, { verificationStatus: "pending" }].map((f) => getList({ ...f, limit: 1 })))
      .then(([all, online, pending]) => {
        const total = all.pagination.total;
        setStats({ total, online: online.pagination.total, offline: total - online.pagination.total, pending: pending.pagination.total });
      })
      .catch((e) => toast.error(errorText(e)));
  }, [reload]);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await getList({
          page, limit: pageSize,
          ...(search.trim() && { search: search.trim() }),
          ...(status && { status }),
          ...(verification && { verificationStatus: verification }),
        });
        if (!ignore) setList({ rows: data.rjs.map(toRow), total: data.pagination.total });
      } catch (e) {
        if (!ignore) { setList({ rows: [], total: 0 }); toast.error(errorText(e)); }
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 300);
    return () => { ignore = true; clearTimeout(timer); };
  }, [search, status, verification, page, pageSize, reload]);

  const filter = (setter) => (value) => { setter(value); setPage(1); };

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
        {statCards.map(({ key, ...card }) => <StatCard key={key} {...card} value={stats[key]?.toLocaleString("en-IN") ?? "—"} />)}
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
        <FilterSelect label="Status" value={status} options={['online', 'offline', 'busy', 'on_call']} onChange={filter(setStatus)} />
        <FilterSelect label="Verification" value={verification} options={['unverified', 'pending', 'verified']} onChange={filter(setVerification)} />
      </div>

      {/* Table */}
      <DataTable
        columns={[rjColumns[0], rjColumns.find((c) => c.key === "category"), ...ringColumns, ...getApiColumns(list.rows).filter((c) => c.key !== "api_categories")]}
        data={rows}
        rowKey="rjId"
        selectable
        selectedRows={selectedRows}
        onSelectRows={setSelectedRows}
        onRowClick={setActiveRj}
        activeRowKey={activeRj?.rjId}
        emptyMessage={loading ? "Loading..." : "No RJs found"}
      />

      <TablePagination
        page={page}
        pageSize={pageSize}
        totalItems={list.total}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />

      {/* RJ detail modal — opens when a row is clicked */}
      {activeRj && <RjDetailModal rj={{ ...activeRj, rings: ringsMap[activeRj.id], category: interestMap[activeRj.id]?.join(", ") || "—" }} onClose={() => setActiveRj(null)} onEdit={() => { setEditing(activeRj); setActiveRj(null); }} onToggleSuspend={toggleSuspend} />}
      {editing && <RjEditModal rj={editing.rawData} onClose={() => setEditing(null)} onSaved={refresh} />}
    </div>
  );
};

export default AllRj;