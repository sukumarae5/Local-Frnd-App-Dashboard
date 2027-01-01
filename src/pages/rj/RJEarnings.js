import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getEarnings, getEarningDetail, getStatement, payout, addBonus, setCommission } from "../../api/RjEarningsApi";
import {
  RefreshCw,
  Download,
  Sparkles,
  Search,
  ChevronDown,
  SlidersHorizontal,
  Coins,
  CalendarDays,
  Landmark,
  CalendarRange,
  Star,
} from "lucide-react";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Cell,
} from "recharts";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import EarningDetails from "./EarningDetails";

/* -------------------------------------------------------------------------- */
/*                                  Mock data                                  */
/* -------------------------------------------------------------------------- */

const totalEarningsTrend = [];

const trendCards = [
  {
    statKey: "totalRJEarnings", label: "Total RJ Earnings",
    value: "",
    badge: "",
    icon: Coins,
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-600",
    chart: true,
  },
  {
    statKey: "todaysEarnings", label: "Today's Earnings",
    value: "",
    badge: "",
    icon: CalendarDays,
    iconBg: "bg-violet-50",
    iconColor: "text-violet-500",
    chart: false,
  },
  {
    statKey: "weeklyEarnings", label: "Weekly Earnings",
    value: "",
    badge: "",
    icon: Landmark,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    chart: false,
  },
  {
    statKey: "monthlyEarnings", label: "Monthly Earnings",
    value: "",
    badge: "",
    icon: CalendarRange,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
    chart: false,
  },
];

const progressCards = [
  {
    statKey: "pendingPayouts", label: "Pending Payouts",
    value: "",
    valueTone: "text-amber-600",
    barColor: "bg-amber-500",
    percent: 15,
  },
  {
    statKey: "completedPayouts", label: "Completed Payouts",
    value: "",
    valueTone: "text-emerald-600",
    barColor: "bg-emerald-500",
    percent: 88,
  },
];

const categoryStyles = {
  Platinum: "bg-indigo-50 text-indigo-600",
  Gold: "bg-amber-50 text-amber-600",
  Silver: "bg-slate-100 text-slate-600",
};

/* -------------------------------------------------------------------------- */
/*                           Reusable components                               */
/* -------------------------------------------------------------------------- */

function TrendCard({
  label,
  value,
  badge,
  icon: Icon,
  iconBg,
  iconColor,
  chart,
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
        >
          <Icon
            className={`h-[18px] w-[18px] ${iconColor}`}
          />
        </div>

        <span className="shrink-0 text-xs font-semibold text-emerald-600">
          ↗ {badge}
        </span>
      </div>

      <p className="mt-3 truncate text-sm text-gray-400">
        {label}
      </p>

      <p className="truncate text-lg font-bold text-gray-800">
        {value}
      </p>

      {chart && (
        <div className="mt-2 h-10">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={totalEarningsTrend}
              margin={{
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
              }}
            >
              <Bar
                dataKey="value"
                radius={[3, 3, 0, 0]}
              >
                {totalEarningsTrend.map(
                  (item, index) => (
                    <Cell
                      key={item.index}
                      fill={
                        index ===
                        totalEarningsTrend.length - 1
                          ? "#4F46E5"
                          : "#C7D2FE"
                      }
                    />
                  )
                )}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

function ProgressCard({
  label,
  value,
  valueTone,
  barColor,
  percent,
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <p className="truncate text-sm text-gray-400">
        {label}
      </p>

      <p className={`truncate text-lg font-bold ${valueTone}`}>
        {value}
      </p>

      <div className="mt-3 h-1.5 w-full rounded-full bg-gray-100">
        <div
          className={`h-1.5 rounded-full ${barColor}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function BonusPaidCard({ value }) {
  return (
    <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <p className="truncate text-sm text-gray-400">
        Bonus Paid
      </p>

      <p className="truncate text-lg font-bold text-violet-600">{value}</p>

      <div className="mt-3 flex items-center gap-1 text-gray-300">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 text-[10px] text-gray-400">
          RJ
        </span>

        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
      </div>
    </div>
  );
}

function AvgEarningsCard({ value }) {
  return (
    <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <p className="truncate text-sm text-gray-400">
        Avg Earnings/RJ
      </p>

      <p className="truncate text-lg font-bold text-gray-800">{value}</p>

      <p className="mt-3 truncate text-xs italic text-gray-400">
        Based on active RJ pool
      </p>
    </div>
  );
}

function FilterField({ label, children }) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-gray-600">
        {label}
      </p>

      {children}
    </div>
  );
}

function FilterSelect({ value }) {
  return (
    <button data-unwired
      type="button"
      className="flex w-full items-center justify-between gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-600 shadow-sm transition hover:border-indigo-200"
    >
      <span>{value}</span>

      <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
    </button>
  );
}

function RJAvatar({ row }) {
  if (row.avatarUrl) {
    return (
      <img
        src={row.avatarUrl}
        alt={row.name}
        className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-transparent transition group-hover:ring-indigo-200"
      />
    );
  }

  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-semibold text-white ring-2 ring-transparent transition group-hover:ring-indigo-200">
      {row.avatar}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Table columns                                 */
/* -------------------------------------------------------------------------- */

const createEarningsColumns = (onRJClick) => [
  {
    key: "name",
    label: "RJ Identity",
    render: (row) => (
      <button
        type="button"
        onClick={() => onRJClick(row)}
        className="group flex items-center gap-3 rounded-xl p-1 text-left transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-100"
      >
        <RJAvatar row={row} />

        <div className="min-w-0">
          <p className="truncate font-semibold text-gray-700 transition group-hover:text-indigo-600">
            {row.name}
          </p>

          <p className="text-xs text-gray-400">
            {row.rjCode}
          </p>
        </div>
      </button>
    ),
  },
  {
    key: "category",
    label: "Category",
    render: (row) => (
      <span
        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
          categoryStyles[row.category] ||
          categoryStyles.Silver
        }`}
      >
        {row.category}
      </span>
    ),
  },
  {
    key: "todays",
    label: "Today's",
    render: (row) => (
      <span className="font-medium text-gray-700">
        {row.todays}
      </span>
    ),
  },
  {
    key: "weekly",
    label: "Weekly",
    render: (row) => (
      <span className="text-gray-700">
        {row.weekly}
      </span>
    ),
  },
  {
    key: "monthly",
    label: "Monthly",
    render: (row) => (
      <span className="text-gray-700">
        {row.monthly}
      </span>
    ),
  },
  {
    key: "lifetime",
    label: "Lifetime",
    render: (row) => (
      <span className="font-semibold text-indigo-600">
        {row.lifetime}
      </span>
    ),
  },
  {
    key: "commission",
    label: "Commission",
    render: (row) => (
      <span className="text-gray-700">
        {row.commission}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <span
        className={`flex items-center gap-1 text-xs font-medium ${row.statusTone}`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${row.statusDot}`}
        />

        {row.status}
      </span>
    ),
  },
];

/* -------------------------------------------------------------------------- */
/*                            Main page component                             */
/* -------------------------------------------------------------------------- */

const money = (v) => (v === undefined ? "—" : `₹${Number(v).toLocaleString("en-IN")}`);
const errorText = (e) => e.response?.data?.message || e.message;

const RJEarnings = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRJ, setSelectedRJ] = useState(null);
  const [list, setList] = useState({ earnings: [], stats: {}, pagination: { total: 0 } });
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      getEarnings({ page, limit: pageSize, ...(search.trim() && { search: search.trim() }) })
        .then((d) => !ignore && setList(d))
        .catch((e) => toast.error(errorText(e)));
    }, 300);
    return () => { ignore = true; clearTimeout(timer); };
  }, [search, page, pageSize, reload]);

  const { stats } = list;
  const paginatedEarnings = list.earnings.map((r) => ({
    id: r.id,
    name: r.fullName,
    rjCode: r.displayCode,
    avatar: r.fullName?.slice(0, 2).toUpperCase(),
    avatarUrl: r.avatarUrl || "",
    category: r.categories?.join(", ") || r.tier || "—",
    todays: money(r.today),
    weekly: money(r.weekly),
    monthly: money(r.monthly),
    lifetime: money(r.lifetime),
    wallet: money(r.walletBalance),
    commission: `${Number(r.commissionRate || 0)}%`,
    status: "—",
    statusTone: "text-gray-400",
    statusDot: "bg-gray-300",
  }));

  const openDetails = async (row) => {
    try {
      const d = await getEarningDetail(row.id);
      const today = d.earningsBreakdownToday;
      const sum = (word) => money(Object.entries(today).filter(([k]) => k.toLowerCase().includes(word)).reduce((t, [, v]) => t + Number(v), 0));
      const mixTotal = d.sourceMix.reduce((t, x) => t + Number(x.amount), 0);
      const colors = ["#4F46E5", "#F59E0B", "#7C3AED", "#10B981"];
      setSelectedRJ({
        ...row,
        todays: money(today.netEarnings),
        voiceCalls: sum("voice"),
        commissionAmount: sum("commission"),
        referralBonus: sum("referral"),
        dynamicMultiplier: false,
        dailyTrend: d.dailyTrend.map((x) => ({ day: new Date(x.date).toLocaleDateString("en-IN", { weekday: "short" }), value: Number(x.amount) })),
        sourceMix: d.sourceMix.map((x, i) => ({
          name: x.type, shortName: x.type.slice(0, 5), color: colors[i % colors.length],
          value: mixTotal ? Math.round((Number(x.amount) / mixTotal) * 100) : 0,
        })),
        payoutHistory: d.payoutHistory.map((p) => ({ date: new Date(p.createdAt).toLocaleDateString("en-IN"), amount: money(p.amount), status: p.status })),
      });
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  const closeEarningDetails = () => setSelectedRJ(null);

  // asks for a number, confirms, then calls the backend once
  const change = async (rj, label, request) => {
    if (busy) return;
    const input = window.prompt(`${label} for ${rj.name}:`);
    if (input === null) return;
    const value = Number(input);
    if (!input.trim() || !(value >= 0)) return toast.error("Enter a valid number");
    if (!window.confirm(`${label}: ${value} for ${rj.name}?`)) return;
    setBusy(true);
    try {
      await request(rj.id, value);
      toast.success("Done");
      closeEarningDetails();
      setReload((n) => n + 1);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const handleProcessPayout = (rj) => change(rj, "Payout amount (₹)", payout);
  const handleAddBonus = (rj) => change(rj, "Bonus amount (₹)", addBonus);
  const handleEditCommission = (rj) => change(rj, "Commission rate (%)", setCommission);

  const handleDownloadStatement = async (rj) => {
    try {
      const statement = await getStatement(rj.id);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([JSON.stringify(statement, null, 2)], { type: "application/json" }));
      link.download = `statement-${rj.rjCode}.json`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  const columns = createEarningsColumns(openDetails);

  const handleSearchChange = (e) => { setSearch(e.target.value); setPage(1); };
  const handlePageSizeChange = (size) => { setPageSize(size); setPage(1); };

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-4 sm:p-6">
      {/* Page header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            RJ Earnings
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            Oversee and manage earnings across the RJ
            network.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button data-unwired
            type="button"
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>

          <button data-unwired
            type="button"
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600"
          >
            <Download className="h-4 w-4" />
            Download
          </button>

          <button data-unwired
            type="button"
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Sparkles className="h-4 w-4" />
            Generate Report
          </button>
        </div>
      </div>

      {/* Top earnings cards: 4 cards in one row on laptop */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {trendCards.map((c) => ({ ...c, value: money(stats[c.statKey]) })).map((card) => (
          <TrendCard
            key={card.label}
            {...card}
          />
        ))}
      </div>

      {/* Summary cards: 4 cards in one row on laptop */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {progressCards.map((c) => ({ ...c, value: money(stats[c.statKey]) })).map((card) => (
          <ProgressCard
            key={card.label}
            {...card}
          />
        ))}

        <BonusPaidCard value={money(stats.bonusPaid)} />
        <AvgEarningsCard value={money(stats.avgEarningsPerRJ)} />
      </div>

      {/* Filters */}
      <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <FilterField label="Search RJ">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={handleSearchChange}
                placeholder="Name or ID"
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </FilterField>

          <FilterField label="Period">
            <FilterSelect value="This Month" />
          </FilterField>

          <FilterField label="Earnings Type">
            <FilterSelect value="All Types" />
          </FilterField>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-48">
            <FilterField label="Status">
              <FilterSelect value="Paid" />
            </FilterField>
          </div>

          <button data-unwired
            type="button"
            className="flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2.5 text-sm font-medium text-indigo-600 transition hover:bg-indigo-100"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Advanced Filters
          </button>
        </div>
      </div>

      {/* Earnings table */}
      <DataTable
        columns={columns}
        data={paginatedEarnings}
        rowKey="rjCode"
        emptyMessage="No earnings records found"
      />

      <TablePagination
        page={page}
        pageSize={pageSize}
        totalItems={list.pagination.total}
        onPageChange={setPage}
        onPageSizeChange={handlePageSizeChange}
      />

      {/* Earning details modal */}
      <EarningDetails
        isOpen={Boolean(selectedRJ)}
        rj={selectedRJ}
        onClose={closeEarningDetails}
        onProcessPayout={handleProcessPayout}
        onAddBonus={handleAddBonus}
        onEditCommission={handleEditCommission}
        onDownloadStatement={
          handleDownloadStatement
        }
      />
    </div>
  );
};

export default RJEarnings;