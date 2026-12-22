import React, { useMemo, useState } from "react";
import {
  Filter, Upload, Plus, ChevronRight, Package, Coins, Wallet, TrendingUp,
  MessageCircle,
} from "lucide-react";
import {
  BarChart, Bar, ResponsiveContainer, Cell, PieChart, Pie,
} from "recharts";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import PackageEditModal from "./PackageEditModal";

/* ------------------------------------------------------------------ */
/*  Mock data — swap for real calls to coinPackages.service.js        */
/* ------------------------------------------------------------------ */

// Bar shapes below are hand-matched to the reference image's small
// sparkline cards — swap for the real time-series once
// coinPackages.service.js returns one.
const sparkline = (seed) => seed.map((v, i) => ({ i, v }));

const statCards = [
  { label: "Total Packages", value: "24", icon: Package, iconBg: "bg-violet-50", iconColor: "text-violet-600",
    trend: sparkline([3, 5, 4, 6, 5, 7]) },
  { label: "Coins Sold Today", value: "12,450", icon: Coins, iconBg: "bg-amber-50", iconColor: "text-amber-500",
    trend: sparkline([4, 4, 6, 5, 7, 8]) },
  { label: "Revenue Today", value: "₹8,240", icon: Wallet, iconBg: "bg-violet-50", iconColor: "text-violet-600",
    trend: sparkline([5, 4, 5, 6, 6, 7]) },
  { label: "Conversion Rate", value: "4.2%", icon: TrendingUp, iconBg: "bg-violet-50", iconColor: "text-violet-600",
    trend: sparkline([3, 4, 4, 5, 6, 6]) },
];

// In a real page this comes from coinPackages.service.js, already
// paginated server-side. Flat array here is a stand-in.
//
// The extra fields (baseCoins, bonusCoins, bestSeller, featured) back
// the PackageEditModal edit form — once coinPackages.service.js
// returns these for real, nothing on the modal side needs to change.
const allPackages = [
  {
    id: "CP-001", name: "Starter Pack", baseCoins: 50, bonusCoins: 5, totalCoins: 55,
    price: 49, badge: "BUDGET", badgeTone: "bg-gray-100 text-gray-500",
    status: "Active", bestSeller: false, featured: false,
  },
  {
    id: "CP-003", name: "Popular Pack", baseCoins: 260, bonusCoins: 40, totalCoins: 300,
    price: 199, badge: "POPULAR", badgeTone: "bg-violet-100 text-violet-600",
    status: "Active", bestSeller: true, featured: false,
  },
  {
    id: "CP-005", name: "Premium Pack", baseCoins: 700, bonusCoins: 100, totalCoins: 800,
    price: 499, badge: "PREMIUM", badgeTone: "bg-amber-100 text-amber-700",
    status: "Active", bestSeller: false, featured: true,
  },
];

const TOTAL_RECORDS = 24;

// Daily revenue for the bottom-left chart — swap for the real series
// once coinPackages.service.js returns one.
const dailyRevenue = [
  { day: "MON", v: 5 }, { day: "TUE", v: 8 }, { day: "WED", v: 6 },
  { day: "THU", v: 9 }, { day: "FRI", v: 7 }, { day: "SAT", v: 10 }, { day: "SUN", v: 6 },
];

const salesDistribution = [
  { name: "Popular Pack", value: 48, color: "#4f46e5" },
  { name: "Mega Saver", value: 22, color: "#8b5cf6" },
  { name: "Others", value: 30, color: "#e0e7ff" },
];

/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

function StatCard({ label, value, icon: Icon, iconBg, iconColor, trend }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
        <Icon className={`h-4.5 w-4.5 ${iconColor}`} />
      </div>
      <p className="mt-3 text-sm text-gray-400">{label}</p>
      <p className="text-lg font-bold text-gray-800">{value}</p>
      <div className="mt-2 h-8">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={trend} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <Bar dataKey="v" radius={[2, 2, 0, 0]} barSize={6} fill="#a5b4fc" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// Column config for the Coin Packages table. Row click (wired from the
// parent via onRowClick) opens the package edit modal.
const packageColumns = [
  {
    key: "name",
    label: "Package",
    render: (row) => (
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50">
          <Coins className="h-4.5 w-4.5 text-indigo-500" />
        </span>
        <p className="font-semibold text-gray-700">{row.name}</p>
      </div>
    ),
  },
  {
    key: "coins",
    label: "Coins Config",
    render: (row) => (
      <>
        <p className="text-gray-700">{row.baseCoins} +{row.bonusCoins} Bonus</p>
        <p className="text-xs text-gray-400">{row.totalCoins} Total</p>
      </>
    ),
  },
  { key: "price", label: "Price (₹)", render: (row) => <span className="font-medium text-gray-700">₹{row.price}</span> },
  {
    key: "badge",
    label: "Badge",
    render: (row) => (
      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${row.badgeTone}`}>{row.badge}</span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-600">
        {row.status.toUpperCase()}
      </span>
    ),
  },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const CoinPackages = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activePkg, setActivePkg] = useState(null);

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">
      {/* Breadcrumb + header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="flex items-center gap-1 text-xs text-gray-400">
            Dashboard <ChevronRight className="h-3 w-3" /> Coins <ChevronRight className="h-3 w-3" />
            <span className="font-medium text-indigo-600">Coin Packages</span>
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-800">Coin Packages</h1>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <Filter className="h-4 w-4" /> Filter
          </button>
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <Upload className="h-4 w-4" /> Export
          </button>
          <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm">
            <Plus className="h-4 w-4" /> Add New Package
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((c) => <StatCard key={c.label} {...c} />)}
      </div>

      {/* Manage packages */}
      <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-gray-800">Manage Packages</h2>

        <DataTable
          columns={packageColumns}
          data={allPackages}
          rowKey="id"
          onRowClick={setActivePkg}
          activeRowKey={activePkg?.id}
          emptyMessage="No packages found"
          className="border-0 shadow-none"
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

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800">Daily Revenue</h3>
            <span className="text-xs text-gray-400">Last 7 Days</span>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyRevenue} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
                <Bar dataKey="v" radius={[4, 4, 0, 0]} barSize={20}>
                  {dailyRevenue.map((_, i) => (
                    <Cell key={i} fill={i === 5 ? "#4f46e5" : "#c7d2fe"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-gray-400">
            {dailyRevenue.map((d) => <span key={d.day}>{d.day}</span>)}
          </div>
        </div>

        <div className="relative rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <h3 className="mb-2 text-sm font-semibold text-gray-800">Sales Distribution</h3>
          <div className="relative h-36">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={salesDistribution} dataKey="value" innerRadius={45} outerRadius={62} paddingAngle={2}>
                  {salesDistribution.map((s) => <Cell key={s.name} fill={s.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-xs text-gray-400">Top Pack</p>
              <p className="text-lg font-bold text-gray-800">48%</p>
            </div>
          </div>
          <div className="mt-2 space-y-1">
            {salesDistribution.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-gray-500">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} /> {s.name}
                </span>
                <span className="font-medium text-gray-700">{s.value}%</span>
              </div>
            ))}
          </div>

          {/* Floating support button — decorative, matches the reference */}
          <button
            className="absolute -bottom-3 -right-3 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg hover:bg-indigo-700"
            aria-label="Support"
          >
            <MessageCircle className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Package edit modal — opens when a row is clicked */}
      <PackageEditModal pkg={activePkg} onClose={() => setActivePkg(null)} />
    </div>
  );
};

export default CoinPackages;