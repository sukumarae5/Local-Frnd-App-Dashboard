import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Search, Ban, PauseCircle, ShieldOff, AlertOctagon,
} from "lucide-react";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import ModerationDetailModal from "./ModerationDetailModal";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to moderation.service.js          */
/* ------------------------------------------------------------------ */

const statCards = [
  { label: "Total Blocked", key: "totalBlocked",
    icon: Ban, iconBg: "bg-indigo-50", iconColor: "text-indigo-600" },
  { label: "Temporarily Suspended", key: "temporarilySuspended",
    icon: PauseCircle, iconBg: "bg-violet-50", iconColor: "text-violet-600" },
  { label: "Permanently Banned", key: "permanentlyBanned",
    icon: ShieldOff, iconBg: "bg-rose-50", iconColor: "text-rose-600" },
  { label: "Blocked Today", key: "blockedToday",
    icon: AlertOctagon, iconBg: "bg-amber-50", iconColor: "text-amber-600" },
];

// In a real page this comes from moderation.service.js, already paginated
// server-side (page/pageSize as query params, totalItems from the
// response). Flat array here is a stand-in — pagination below is wired
// exactly as it would be against that real response.
//
// The extra fields (userId, blockedBy, expiry, appeal, timeline) back the
// ModerationDetailModal detail view — once moderation.service.js returns
// these for real, nothing on the modal side needs to change.
const blockTypeTone = {
  PERMANENT: "bg-rose-100 text-rose-600",
  SUSPENDED: "bg-violet-100 text-violet-600",
  BLOCKED: "bg-amber-100 text-amber-600",
};

/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

function StatCard({ label, value, badge, badgeTone, icon: Icon, iconBg, iconColor }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
          <Icon className={`h-4.5 w-4.5 ${iconColor}`} />
        </div>
      </div>
      <p className="mt-3 text-sm text-gray-400">{label}</p>
      <p className="text-lg font-bold text-gray-800">{value}</p>
      {badge && <p className={`text-xs font-medium ${badgeTone}`}>{badge}</p>}
    </div>
  );
}


// Column config for the Blocked Users table. Row click (wired from the
// parent via onRowClick) opens the moderation detail modal — no per-cell
// action buttons needed here since the whole row is the entry point.
const blockedColumns = [
  {
    key: "name",
    label: "Profile",
    render: (row) => (
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
          {row.photo ? <img src={row.photo} alt="" className="h-9 w-9 rounded-full object-cover" /> : row.avatar}
        </span>
        <div>
          <p className="font-semibold text-gray-700">{row.name}</p>
          <p className="text-xs text-indigo-500">{row.email}</p>
        </div>
      </div>
    ),
  },
  { key: "userId", label: "User ID", render: (row) => <span className="text-gray-600">{row.userId}</span> },
  { key: "blockDate", label: "Block Date", render: (row) => <span className="text-gray-600">{row.blockDate}</span> },
  {
    key: "blockType",
    label: "Block Type",
    render: (row) => (
      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${blockTypeTone[row.blockType]}`}>
        {row.blockType}
      </span>
    ),
  },
  { key: "reason", label: "Reason", render: (row) => <span className="text-gray-600">{row.reason}</span> },
  { key: "status", label: "Status", render: (row) => <span className="text-gray-600">{row.status}</span> },
  { key: "blockedBy", label: "Action By", render: (row) => <span className="text-gray-600">{row.blockedBy}</span> },
  { key: "expiry", label: "Expiry", render: (row) => <span className="text-gray-600">{row.expiry}</span> },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const API = `${process.env.REACT_APP_API}/api/moderation`;
const errorText = (e) => e.response?.data?.message || e.message;
const day = (v) => (v ? new Date(v).toLocaleDateString("en-IN") : "—");
const selectClass = "rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 shadow-sm";

const toRow = (u) => ({
  id: u.id,
  userId: u.displayCode || u.id,
  name: u.fullName,
  email: u.email || "—",
  photo: u.avatarUrl,
  avatar: u.fullName?.slice(0, 2).toUpperCase(),
  status: u.status,
  blockType: u.blockType === "permanent" ? "PERMANENT" : u.status === "suspended" ? "SUSPENDED" : "BLOCKED",
  reason: u.reason || "—",
  blockDate: day(u.blockDate),
  blockedBy: u.blockedByName || "—",
  expiry: day(u.expiresAt),
});

const BlockedUsers = () => {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ blockType: "", reason: "", appealStatus: "", date: "" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [data, setData] = useState({ users: [], stats: {}, total: 0 });
  const [loading, setLoading] = useState(true);
  const [activeUser, setActiveUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      const { date, ...rest } = filters;
      const params = Object.fromEntries(
        Object.entries({ page, limit: pageSize, search: search.trim(), ...rest }).filter(([, v]) => v !== "")
      );
      if (date) Object.assign(params, { dateFrom: `${date}T00:00:00`, dateTo: `${date}T23:59:59` });
      try {
        const res = (await axios.get(`${API}/blocked`, { params })).data.data;
        if (!ignore) setData({ users: res.users.map(toRow), stats: res.stats, total: res.pagination.total });
      } catch (e) {
        if (!ignore) { setData({ users: [], stats: {}, total: 0 }); toast.error(errorText(e)); }
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 300);
    return () => { ignore = true; clearTimeout(timer); };
  }, [search, filters, page, pageSize, reload]);

  const setFilter = (key, value) => { setFilters((f) => ({ ...f, [key]: value })); setPage(1); };

  const openDetails = async (row) => {
    try {
      const { user, currentBlock, timeline } = (await axios.get(`${API}/blocked/${row.id}`)).data.data;
      const appeal = currentBlock?.appeal;
      setActiveUser({
        ...row,
        status: user.status,
        reason: currentBlock?.reason || "—",
        blockDate: day(currentBlock?.createdAt),
        blockedBy: currentBlock?.changedByName,
        expiry: day(currentBlock?.expiresAt),
        appeal: appeal?.status === "pending" ? appeal.message : null,
        appealId: appeal?.id,
        timeline: timeline.map((t) => ({
          label: `${t.previousStatus} → ${t.newStatus}${t.reason ? `: ${t.reason}` : ""}`,
          meta: `${new Date(t.createdAt).toLocaleString("en-IN")} · ${t.changedByName}`,
        })),
      });
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  // Returns the request for an action, or null if the admin cancels
  const buildRequest = (action) => {
    const url = `${API}/blocked/${activeUser.id}`;
    if (action === "unblock") {
      const reason = window.prompt(`Reason to restore ${activeUser.name} (optional):`);
      return reason === null ? null : () => axios.patch(`${url}/unblock`, reason.trim() ? { reason: reason.trim() } : {});
    }
    if (action === "update") {
      const value = window.prompt('Type "permanent" to ban, or the number of days for a temporary block:')?.trim().toLowerCase();
      if (!value) return null;
      const days = Number(value);
      if (value !== "permanent" && !(days > 0)) { toast.error("Enter permanent or a number of days"); return null; }
      const body = value === "permanent"
        ? { blockType: "permanent", expiresAt: null }
        : { blockType: "temporary", expiresAt: new Date(Date.now() + days * 86400000).toISOString() };
      return () => axios.patch(`${url}/block`, body);
    }
    if (!window.confirm(`Mark this appeal as ${action}?`)) return null;
    return () => axios.patch(`${API}/appeals/${activeUser.appealId}/decision`, { status: action });
  };

  const handleAction = async (action) => {
    if (busy) return;
    if (action === "audit") {
      try {
        const res = (await axios.get(`${API}/blocked/${activeUser.id}/audit`)).data.data;
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([JSON.stringify(res, null, 2)], { type: "application/json" }));
        link.download = `audit-${activeUser.userId}.json`;
        link.click();
        URL.revokeObjectURL(link.href);
      } catch (e) {
        toast.error(errorText(e));
      }
      return;
    }
    const request = buildRequest(action);
    if (!request) return;
    setBusy(true);
    try {
      await request();
      toast.success("Updated successfully");
      setActiveUser(null);
      setReload((n) => n + 1);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* Breadcrumb */}
      <div>
        <p className="text-xs text-gray-400">
          Dashboard <span className="mx-1">›</span> User Management <span className="mx-1">›</span>
          <span className="font-medium text-gray-700"> Blocked Users</span>
        </p>
        <h1 className="mt-1 text-2xl font-bold text-gray-800">Blocked Users</h1>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {statCards.map(({ key, ...card }) => <StatCard key={key} {...card} value={data.stats[key] ?? "-"} />)}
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
          placeholder="Search by name, ID or email..."
          className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3">
        <select className={selectClass} value={filters.blockType} onChange={(e) => setFilter("blockType", e.target.value)}>
          <option value="">Block Status</option>
          <option value="temporary">Temporary</option>
          <option value="permanent">Permanent</option>
        </select>
        <input className={selectClass} placeholder="Reason" value={filters.reason} onChange={(e) => setFilter("reason", e.target.value)} />
        <select className={selectClass} value={filters.appealStatus} onChange={(e) => setFilter("appealStatus", e.target.value)}>
          <option value="">Appeal Status</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
        </select>
        <input type="date" className={selectClass} value={filters.date} onChange={(e) => setFilter("date", e.target.value)} />
      </div>

      {/* Table */}
      <DataTable
        columns={blockedColumns}
        data={data.users}
        rowKey="userId"
        onRowClick={openDetails}
        emptyMessage={loading ? "Loading..." : "No blocked users found"}
      />

      <TablePagination
        page={page}
        pageSize={pageSize}
        totalItems={data.total}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />

      {/* Moderation detail modal — opens when a row is clicked */}
      <ModerationDetailModal user={activeUser} onClose={() => setActiveUser(null)} onAction={handleAction} busy={busy} />
    </div>
  );
};

export default BlockedUsers;