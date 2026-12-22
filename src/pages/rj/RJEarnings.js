import React, { useMemo, useState } from "react";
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

const totalEarningsTrend = [3, 4, 3, 5, 4, 6, 9].map(
  (value, index) => ({
    index,
    value,
  })
);

const trendCards = [
  {
    label: "Total RJ Earnings",
    value: "₹85,40,000",
    badge: "+12%",
    icon: Coins,
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-600",
    chart: true,
  },
  {
    label: "Today's Earnings",
    value: "₹1,42,500",
    badge: "+8%",
    icon: CalendarDays,
    iconBg: "bg-violet-50",
    iconColor: "text-violet-500",
    chart: false,
  },
  {
    label: "Weekly Earnings",
    value: "₹9,85,000",
    badge: "+5%",
    icon: Landmark,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    chart: false,
  },
  {
    label: "Monthly Earnings",
    value: "₹42,50,000",
    badge: "+10%",
    icon: CalendarRange,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
    chart: false,
  },
];

const progressCards = [
  {
    label: "Pending Payouts",
    value: "₹12,45,000",
    valueTone: "text-amber-600",
    barColor: "bg-amber-500",
    percent: 15,
  },
  {
    label: "Completed Payouts",
    value: "₹72,95,000",
    valueTone: "text-emerald-600",
    barColor: "bg-emerald-500",
    percent: 88,
  },
];

const allEarnings = [
  {
    name: "Ananya Singh",
    avatar: "AS",
    avatarUrl: "",
    category: "Platinum",
    rjCode: "LF-RJ-2024-001",

    todays: "₹10,275",
    weekly: "₹68,450",
    monthly: "₹2,84,000",
    lifetime: "₹15,40,250",
    wallet: "₹12,450",

    commission: "15%",
    commissionAmount: "₹1,275",
    voiceCalls: "₹8,500",
    referralBonus: "₹500",

    status: "Pending",
    statusTone: "text-amber-600",
    statusDot: "bg-amber-500",

    dynamicMultiplier: true,

    dailyTrend: [
      { day: "Mon", value: 35 },
      { day: "Tue", value: 58 },
      { day: "Wed", value: 32 },
      { day: "Thu", value: 78 },
      { day: "Fri", value: 52 },
      { day: "Sat", value: 68 },
      { day: "Sun", value: 88 },
    ],

    sourceMix: [
      {
        name: "Voice",
        shortName: "Voice",
        value: 62,
        color: "#4F46E5",
      },
      {
        name: "Bonus",
        shortName: "Bonus",
        value: 22,
        color: "#F59E0B",
      },
      {
        name: "Referral",
        shortName: "Ref",
        value: 16,
        color: "#7C3AED",
      },
    ],

    payoutHistory: [
      {
        date: "Mar 15, 2024",
        amount: "₹1,20,000",
        status: "Success",
      },
      {
        date: "Feb 15, 2024",
        amount: "₹98,500",
        status: "Success",
      },
    ],
  },
  {
    name: "Rahul Sharma",
    avatar: "RS",
    avatarUrl: "",
    category: "Gold",
    rjCode: "LF-RJ-2024-042",

    todays: "₹4,250",
    weekly: "₹32,800",
    monthly: "₹1,45,500",
    lifetime: "₹8,90,400",
    wallet: "₹8,200",

    commission: "12%",
    commissionAmount: "₹455",
    voiceCalls: "₹3,295",
    referralBonus: "₹500",

    status: "Paid",
    statusTone: "text-emerald-600",
    statusDot: "bg-emerald-500",

    dynamicMultiplier: false,

    dailyTrend: [
      { day: "Mon", value: 28 },
      { day: "Tue", value: 44 },
      { day: "Wed", value: 38 },
      { day: "Thu", value: 57 },
      { day: "Fri", value: 50 },
      { day: "Sat", value: 64 },
      { day: "Sun", value: 72 },
    ],

    sourceMix: [
      {
        name: "Voice",
        shortName: "Voice",
        value: 70,
        color: "#4F46E5",
      },
      {
        name: "Bonus",
        shortName: "Bonus",
        value: 18,
        color: "#F59E0B",
      },
      {
        name: "Referral",
        shortName: "Ref",
        value: 12,
        color: "#7C3AED",
      },
    ],

    payoutHistory: [
      {
        date: "Mar 15, 2024",
        amount: "₹82,000",
        status: "Success",
      },
      {
        date: "Feb 15, 2024",
        amount: "₹76,500",
        status: "Success",
      },
    ],
  },
  {
    name: "Kavya Sethi",
    avatar: "KS",
    avatarUrl: "",
    category: "Platinum",
    rjCode: "LF-RJ-2024-098",

    todays: "₹7,800",
    weekly: "₹45,250",
    monthly: "₹2,02,000",
    lifetime: "₹11,65,800",
    wallet: "₹10,800",

    commission: "15%",
    commissionAmount: "₹975",
    voiceCalls: "₹6,325",
    referralBonus: "₹500",

    status: "Pending",
    statusTone: "text-amber-600",
    statusDot: "bg-amber-500",

    dynamicMultiplier: true,

    dailyTrend: [
      { day: "Mon", value: 32 },
      { day: "Tue", value: 48 },
      { day: "Wed", value: 42 },
      { day: "Thu", value: 70 },
      { day: "Fri", value: 62 },
      { day: "Sat", value: 76 },
      { day: "Sun", value: 84 },
    ],

    sourceMix: [
      {
        name: "Voice",
        shortName: "Voice",
        value: 66,
        color: "#4F46E5",
      },
      {
        name: "Bonus",
        shortName: "Bonus",
        value: 20,
        color: "#F59E0B",
      },
      {
        name: "Referral",
        shortName: "Ref",
        value: 14,
        color: "#7C3AED",
      },
    ],

    payoutHistory: [
      {
        date: "Mar 15, 2024",
        amount: "₹1,05,000",
        status: "Success",
      },
      {
        date: "Feb 15, 2024",
        amount: "₹92,000",
        status: "Success",
      },
    ],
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

function BonusPaidCard() {
  return (
    <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <p className="truncate text-sm text-gray-400">
        Bonus Paid
      </p>

      <p className="truncate text-lg font-bold text-violet-600">
        ₹4,20,000
      </p>

      <div className="mt-3 flex items-center gap-1 text-gray-300">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 text-[10px] text-gray-400">
          RJ
        </span>

        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
      </div>
    </div>
  );
}

function AvgEarningsCard() {
  return (
    <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <p className="truncate text-sm text-gray-400">
        Avg Earnings/RJ
      </p>

      <p className="truncate text-lg font-bold text-gray-800">
        ₹32,500
      </p>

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
    <button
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

const RJEarnings = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRJ, setSelectedRJ] = useState(null);

  const earningsColumns = useMemo(
    () => createEarningsColumns(setSelectedRJ),
    []
  );

  const filteredEarnings = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) {
      return allEarnings;
    }

    return allEarnings.filter((row) =>
      [row.name, row.rjCode, row.category].some(
        (field) =>
          field.toLowerCase().includes(searchValue)
      )
    );
  }, [search]);

  const paginatedEarnings = useMemo(() => {
    const startIndex = (page - 1) * pageSize;

    return filteredEarnings.slice(
      startIndex,
      startIndex + pageSize
    );
  }, [filteredEarnings, page, pageSize]);

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setPage(1);
  };

  const closeEarningDetails = () => {
    setSelectedRJ(null);
  };

  const handleProcessPayout = (rj) => {
    console.log("Process payout:", rj);
  };

  const handleAddBonus = (rj) => {
    console.log("Add bonus:", rj);
  };

  const handleEditCommission = (rj) => {
    console.log("Edit commission:", rj);
  };

  const handleDownloadStatement = (rj) => {
    console.log("Download statement:", rj);
  };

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
          <button
            type="button"
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>

          <button
            type="button"
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600"
          >
            <Download className="h-4 w-4" />
            Download
          </button>

          <button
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
        {trendCards.map((card) => (
          <TrendCard
            key={card.label}
            {...card}
          />
        ))}
      </div>

      {/* Summary cards: 4 cards in one row on laptop */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {progressCards.map((card) => (
          <ProgressCard
            key={card.label}
            {...card}
          />
        ))}

        <BonusPaidCard />
        <AvgEarningsCard />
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

          <button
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
        columns={earningsColumns}
        data={paginatedEarnings}
        rowKey="rjCode"
        emptyMessage="No earnings records found"
      />

      <TablePagination
        page={page}
        pageSize={pageSize}
        totalItems={filteredEarnings.length}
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