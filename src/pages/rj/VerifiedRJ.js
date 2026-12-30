import React, { useMemo, useState } from "react";
import {
  RefreshCw,
  Download,
  UserPlus,
  ChevronRight,
  Search,
  ChevronDown,
  Calendar,
  SlidersHorizontal,
  Users,
  CheckCircle2,
  Wifi,
  Headset,
  Star,
  TrendingUp,
  ShieldCheck,
  ChevronLeft,
} from "lucide-react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";

import DataTable from "../../components/table/DataTable";
import useRjList from "./useRjList";
import RJVerifiedModal from "../../pages/rj/RJVerifiedModal";

/* ------------------------------------------------------------------ */
/* Stat card data                                                     */
/* ------------------------------------------------------------------ */

const statCards = [
  {
    key: "verified", label: "Total RJs",
    value: "—",
    badge: "+12%",
    badgeTone: "text-emerald-600",
    icon: Users,
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-600",
    trend: [4, 5, 4, 6, 5, 7, 6, 8].map((value, index) => ({
      index,
      value,
    })),
    stroke: "#4f46e5",
  },
  {
    label: "Active",
    value: "—",
    badge: "88%",
    badgeTone: "text-emerald-600",
    icon: CheckCircle2,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },
  {
    label: "Online",
    value: "—",
    badge: "Now",
    badgeTone: "text-violet-500",
    icon: Wifi,
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
  },
  {
    label: "Busy",
    value: "—",
    badge: "High",
    badgeTone: "text-rose-500",
    icon: Headset,
    iconBg: "bg-rose-50",
    iconColor: "text-rose-500",
  },
  {
    label: "Top Rated",
    value: "—",
    badge: "Top",
    badgeTone: "text-amber-500",
    icon: Star,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-500",
  },
  {
    label: "Avg Rating",
    value: "—",
    badge: "4.8",
    badgeTone: "text-blue-500",
    icon: Star,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
  },
  {
    label: "Monthly Earn",
    value: "—",
    badge: "+8%",
    badgeTone: "text-emerald-600",
    icon: TrendingUp,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
  },
  {
    label: "KYC Compliance",
    value: "—",
    badge: "99.2%",
    badgeTone: "text-teal-500",
    icon: ShieldCheck,
    iconBg: "bg-teal-50",
    iconColor: "text-teal-500",
  },
];

/* ------------------------------------------------------------------ */
/* RJ table data                                                      */
/* ------------------------------------------------------------------ */

const categoryTone = "bg-indigo-50 text-indigo-600";

/* ------------------------------------------------------------------ */
/* Reusable components                                                */
/* ------------------------------------------------------------------ */

const StatCard = ({
  label,
  value,
  badge,
  badgeTone,
  icon: Icon,
  iconBg,
  iconColor,
  trend,
  stroke,
}) => {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-full ${iconBg}`}
        >
          <Icon className={`h-4 w-4 ${iconColor}`} />
        </div>

        <span className={`text-xs font-semibold ${badgeTone}`}>
          {badge}
        </span>
      </div>

      <p className="mt-3 text-xs text-gray-400">{label}</p>

      <p className="text-lg font-bold text-gray-800">{value}</p>

      {trend && (
        <div className="mt-1 h-6">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={trend}
              margin={{
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
              }}
            >
              <Line
                type="monotone"
                dataKey="value"
                stroke={stroke}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

const FilterSelect = ({ icon: Icon, label }) => {
  return (
    <button
      type="button"
      className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 shadow-sm transition hover:bg-gray-50"
    >
      {Icon && <Icon className="h-3.5 w-3.5" />}

      {label}

      <ChevronDown className="h-3.5 w-3.5" />
    </button>
  );
};

/* ------------------------------------------------------------------ */
/* Table columns                                                      */
/* ------------------------------------------------------------------ */

const createVerifiedColumns = (onOpenProfile) => [
  {
    key: "name",
    label: "Profile",
    render: (row) => (
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onOpenProfile(row);
        }}
        className="group flex items-center gap-3 rounded-xl text-left outline-none transition hover:opacity-80 focus-visible:ring-2 focus-visible:ring-indigo-300"
        aria-label={`Open ${row.name} profile`}
      >
        <div className="relative shrink-0">
          {row.avatarUrl ? (
            <img
              src={row.avatarUrl}
              alt={row.name}
              className="h-9 w-9 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
              {row.avatar}
            </span>
          )}

          {row.online && (
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          )}
        </div>

        <div>
          <p className="flex items-center gap-1 font-semibold text-gray-700 transition group-hover:text-indigo-600">
            {row.name}

            {row.verified && (
              <CheckCircle2 className="h-3.5 w-3.5 fill-blue-500 text-white" />
            )}
          </p>

          <p className="text-xs text-gray-400">{row.location}</p>
        </div>
      </button>
    ),
  },
  {
    key: "rjId",
    label: "RJ ID",
    render: (row) => (
      <span className="text-gray-600">{row.rjId}</span>
    ),
  },
  {
    key: "category",
    label: "Category",
    render: (row) => (
      <span
        className={`rounded-full px-2.5 py-1 text-xs font-medium ${categoryTone}`}
      >
        {row.category}
      </span>
    ),
  },
  {
    key: "languages",
    label: "Languages",
    render: (row) => (
      <span className="text-gray-600">{row.languages}</span>
    ),
  },
  {
    key: "rating",
    label: "Rating",
    render: (row) => (
      <span className="flex items-center gap-1 text-gray-700">
        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
        {row.rating}
      </span>
    ),
  },
  {
    key: "exp",
    label: "Exp.",
    render: (row) => (
      <span className="text-gray-600">{row.exp}</span>
    ),
  },
  {
    key: "availability",
    label: "Availability",
    render: (row) => (
      <span className={`font-medium ${row.availabilityTone}`}>
        {row.availability}
      </span>
    ),
  },
  {
    key: "todaysEarn",
    label: "Today's Earn.",
    render: (row) => (
      <span className="text-gray-700">{row.todaysEarn}</span>
    ),
  },
  {
    key: "wallet",
    label: "Wallet",
    render: (row) => (
      <span className="text-gray-700">{row.wallet}</span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <span className="flex w-fit items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-600">
        <ShieldCheck className="h-3 w-3" />
        {row.status}
      </span>
    ),
  },
];

/* ------------------------------------------------------------------ */
/* Main component                                                     */
/* ------------------------------------------------------------------ */

const PAGE_SIZE = 25;

const VerifiedRJ = () => {
  const [search, setSearch] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectedRJ, setSelectedRJ] = useState(null);
  const [page, setPage] = useState(1);
  const { rjs, total, counts, busy, setVerification } = useRjList({ verificationStatus: "verified", search, page, pageSize: PAGE_SIZE });

  const verifiedColumns = useMemo(
    () => createVerifiedColumns((row) => setSelectedRJ(row)),
    []
  );

  const filteredRjs = rjs.map((r) => ({
    id: r.id,
    rjId: r.displayCode,
    name: r.fullName,
    avatar: r.fullName?.slice(0, 2).toUpperCase(),
    avatarUrl: r.avatarUrl,
    online: r.isOnline,
    verified: true,
    location: "—",
    category: r.categories?.join(", ") || "—",
    languages: r.languages?.join(", ") || "—",
    rating: r.avgRating ?? "—",
    totalCalls: r.totalCallsCount ?? 0,
    exp: "—",
    availability: r.isOnline ? "Online" : "Offline",
    availabilityTone: r.isOnline ? "bg-emerald-50 text-emerald-600" : "bg-gray-100 text-gray-500",
    todaysEarn: "—",
    weekEarnings: "—",
    wallet: "—",
    status: r.status,
    earningTrend: [],
  }));
  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const columns = [
    ...verifiedColumns,
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <button type="button" disabled={busy} onClick={(e) => { e.stopPropagation(); setVerification(row, "unverified", `Revoke verification of ${row.name}?`); }}
          className="whitespace-nowrap rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">
          Revoke
        </button>
      ),
    },
  ];

  const handleSendMessage = (rj) => {
    console.log("Send message to:", rj);
  };

  const handleCallRJ = (rj) => {
    console.log("Call RJ:", rj);
  };

  const handleViewLedger = (rj) => {
    console.log("View ledger:", rj);
  };

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* Breadcrumb and heading */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="flex items-center gap-1 text-xs text-gray-400">
            Dashboard

            <ChevronRight className="h-3 w-3" />

            RJ Management

            <ChevronRight className="h-3 w-3" />

            <span className="font-medium text-indigo-600">
              Verified RJs
            </span>
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-800">
            Verified RJs
          </h1>

          <p className="mt-1 max-w-lg text-sm text-gray-400">
            Manage approved Relationship Jockeys, monitor performance,
            earnings, KYC compliance, and account activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm transition hover:bg-gray-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>

          <button
            type="button"
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm transition hover:bg-gray-50"
          >
            <Download className="h-4 w-4" />
            Export
          </button>

          <button
            type="button"
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <UserPlus className="h-4 w-4" />
            Add Verified RJ
          </button>
        </div>
      </div>

      {/* Statistics */}
    {/* Statistics */}
<div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
  {statCards.map((card) => {
    const { key, ...statProps } = card;

    return (
      <StatCard
        key={key || card.label}
        {...statProps}
        value={counts[key] ?? card.value}
      />
    );
  })}
</div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search by RJ Name or ID"
            className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm text-gray-700 placeholder:text-gray-400 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <FilterSelect label="Availability" />
        <FilterSelect label="Category" />
        <FilterSelect label="Languages" />
        <FilterSelect label="Rating 4.0+" />
        <FilterSelect icon={Calendar} label="Date Range" />

        <button
          type="button"
          aria-label="More filters"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 shadow-sm transition hover:bg-gray-50"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* RJ table */}
      <DataTable
        columns={columns}
        data={filteredRjs}
        rowKey="rjId"
        selectable
        selectedRows={selectedRows}
        onSelectRows={setSelectedRows}
        emptyMessage="No verified RJs found"
      />

      {/* Pagination */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm sm:flex-row">
        <p className="text-xs text-gray-400">
          Showing {filteredRjs.length} of{" "}
          {total.toLocaleString()} Verified RJs
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setPage((currentPage) =>
                Math.max(1, currentPage - 1)
              )
            }
            disabled={page === 1}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 text-gray-400 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          {[page - 1, page, page + 1].filter((n) => n >= 1 && n <= totalPages).map((pageNumber) => (
            <button
              type="button"
              key={pageNumber}
              onClick={() => setPage(pageNumber)}
              className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-medium transition ${
                page === pageNumber
                  ? "bg-indigo-600 text-white"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              {pageNumber}
            </button>
          ))}

          <button
            type="button"
            onClick={() =>
              setPage((currentPage) =>
                Math.min(totalPages, currentPage + 1)
              )
            }
            disabled={page === totalPages}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 text-gray-400 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Right-side RJ profile modal */}
      <RJVerifiedModal
        isOpen={Boolean(selectedRJ)}
        rj={selectedRJ}
        onClose={() => setSelectedRJ(null)}
        onSendMessage={handleSendMessage}
        onCall={handleCallRJ}
        onViewLedger={handleViewLedger}
      />
    </div>
  );
};

export default VerifiedRJ;