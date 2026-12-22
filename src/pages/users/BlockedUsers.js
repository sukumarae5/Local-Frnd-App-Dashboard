import React, { useMemo, useState } from "react";
import {
  Search, ChevronDown, Calendar, Ban, PauseCircle, ShieldOff, AlertOctagon,
} from "lucide-react";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import ModerationDetailModal from "./ModerationDetailModal";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to moderation.service.js          */
/* ------------------------------------------------------------------ */

const statCards = [
  { label: "Total Blocked", value: "12,432", badge: "+2.4%", badgeTone: "text-emerald-600",
    icon: Ban, iconBg: "bg-indigo-50", iconColor: "text-indigo-600" },
  { label: "Temporarily Suspended", value: "1,204", badge: "Active suspensions", badgeTone: "text-gray-400",
    icon: PauseCircle, iconBg: "bg-violet-50", iconColor: "text-violet-600" },
  { label: "Permanently Banned", value: "8,912", badge: "Irreversible actions", badgeTone: "text-gray-400",
    icon: ShieldOff, iconBg: "bg-rose-50", iconColor: "text-rose-600" },
  { label: "Blocked Today", value: "42", badge: "Alert High activity", badgeTone: "text-amber-600",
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
const allBlockedUsers = [
  {
    name: "Alex Thompson", email: "alex.t@example.com", avatar: "AT", userId: "#LK-9821",
    blockDate: "Oct 12, 2023", blockType: "PERMANENT", reason: "Fraud / Payment",
    status: "Permanently Banned", blockedBy: "Auto-Mod (AI)", expiry: "Never (Permanent)",
  },
  {
    name: "Elena Rodriguez", email: "elena.r@lokafrnd.app", avatar: "ER", userId: "#LK-4402",
    blockDate: "Nov 04, 2023", blockType: "SUSPENDED", reason: "Harassment / Abuse",
    status: "Temporarily Suspended", blockedBy: "Auto-Mod (AI)", expiry: "Dec 04, 2023 (30 days)",
    appeal: "I didn't realize my comments were violating the community guidelines. I was having a heated debate and lost my temper. I apologize and promise to follow all rules going forward. Please reconsider my suspension.",
  },
  {
    name: "Marcus Chen", email: "m.chen@network.org", avatar: "MC", userId: "#LK-1193",
    blockDate: "Nov 15, 2023", blockType: "PERMANENT", reason: "Spam / Activity",
    status: "Permanently Banned", blockedBy: "Moderator Review", expiry: "Never (Permanent)",
  },
];

const TOTAL_RECORDS = 12432;

const blockTypeTone = {
  PERMANENT: "bg-rose-100 text-rose-600",
  SUSPENDED: "bg-violet-100 text-violet-600",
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

function FilterSelect({ label }) {
  return (
    <button className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 shadow-sm">
      {label}
      <ChevronDown className="h-3.5 w-3.5" />
    </button>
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
          {row.avatar}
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
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const BlockedUsers = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeUser, setActiveUser] = useState(null);

  // Client-side filter over the mock array. Once moderation.service.js is
  // live, `search` gets sent as a query param instead and the server
  // returns an already-filtered, already-paged response.
  const filteredUsers = useMemo(() => {
    if (!search.trim()) return allBlockedUsers;
    const q = search.toLowerCase();
    return allBlockedUsers.filter((row) =>
      [row.name, row.userId, row.email].some((field) => field.toLowerCase().includes(q))
    );
  }, [search]);

  const paginatedUsers = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, page, pageSize]);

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
          placeholder="Search by name, ID or email..."
          className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3">
        <FilterSelect label="Block Status" />
        <FilterSelect label="Reason" />
        <FilterSelect label="Appeal Status" />
        <button className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-400 shadow-sm">
          <Calendar className="h-3.5 w-3.5" /> dd-mm-yyyy
        </button>
      </div>

      {/* Table */}
      <DataTable
        columns={blockedColumns}
        data={paginatedUsers}
        rowKey="userId"
        onRowClick={setActiveUser}
        emptyMessage="No blocked users found"
      />

      <TablePagination
        page={page}
        pageSize={pageSize}
        totalItems={search.trim() ? filteredUsers.length : TOTAL_RECORDS}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />

      {/* Moderation detail modal — opens when a row is clicked */}
      <ModerationDetailModal user={activeUser} onClose={() => setActiveUser(null)} />
    </div>
  );
};

export default BlockedUsers;