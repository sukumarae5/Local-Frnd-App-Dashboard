import React, { useState } from "react";
import { useSelector } from "react-redux";

import {
  ChevronRight,
  Download,
  Plus,
  Users,
  Radio,
  Phone,
  DollarSign,
  TrendingUp,
  Wallet,
  Coins,
} from "lucide-react";

import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

/* ------------------------------------------------------------------ */
/* Dashboard Static Data                                              */
/* Later you can replace this data with Dashboard API                 */
/* ------------------------------------------------------------------ */

const statCards = [
  {
    label: "Total Users",
    value: "1.2M",
    delta: "+8%",
    icon: Users,
    tint: "bg-indigo-50 text-indigo-600",
    color: "#4f46e5",
    spark: [4, 6, 5, 8, 7, 10, 9],
  },
  {
    label: "Active Users",
    value: "45.2k",
    delta: "+5%",
    icon: Users,
    tint: "bg-violet-50 text-violet-600",
    color: "#7c3aed",
    spark: [5, 5, 7, 6, 8, 9, 11],
  },
  {
    label: "Online RJ",
    value: "842",
    delta: "+3%",
    icon: Radio,
    tint: "bg-amber-50 text-amber-600",
    color: "#d97706",
    spark: [6, 7, 6, 8, 8, 7, 9],
  },
  {
    label: "Live Calls",
    value: "3.2k",
    delta: "+12%",
    icon: Phone,
    tint: "bg-rose-50 text-rose-600",
    color: "#e11d48",
    spark: [3, 5, 4, 7, 6, 9, 10],
  },
  {
    label: "Today's Rev",
    value: "$4.8k",
    delta: "+22%",
    icon: DollarSign,
    tint: "bg-blue-50 text-blue-600",
    color: "#2563eb",
    spark: [4, 4, 6, 5, 8, 9, 12],
  },
  {
    label: "Total Revenue",
    value: "$128.4k",
    delta: "+9%",
    icon: TrendingUp,
    tint: "bg-emerald-50 text-emerald-600",
    color: "#059669",
    spark: [6, 7, 7, 9, 8, 10, 11],
  },
  {
    label: "Wallet Bal",
    value: "$24k",
    delta: "Stable",
    icon: Wallet,
    tint: "bg-orange-50 text-orange-600",
    color: "#ea580c",
    spark: [7, 7, 8, 7, 8, 8, 7],
  },
  {
    label: "Coin Purchase",
    value: "12.5M",
    delta: "+15%",
    icon: Coins,
    tint: "bg-purple-50 text-purple-600",
    color: "#9333ea",
    spark: [4, 6, 5, 8, 7, 11, 12],
  },
];

/* ------------------------------------------------------------------ */
/* Revenue Analytics                                                  */
/* ------------------------------------------------------------------ */

const revenueByRange = {
  Week: [
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
    "Sun",
  ].map((label, index) => ({
    label,
    value: [35, 20, 45, 40, 68, 58, 88][index],
  })),

  Month: Array.from(
    {
      length: 12,
    },
    (_, index) => ({
      label: `W${index + 1}`,
      value: [
        30,
        42,
        25,
        55,
        48,
        60,
        50,
        70,
        62,
        75,
        68,
        90,
      ][index],
    })
  ),
};

/* ------------------------------------------------------------------ */
/* Revenue Category                                                   */
/* ------------------------------------------------------------------ */

const revenueByCategory = [
  {
    name: "Voice Calls",
    value: 72,
    color: "#4f46e5",
  },
  {
    name: "Subscriptions",
    value: 18,
    color: "#a78bfa",
  },
  {
    name: "Gifts",
    value: 10,
    color: "#d97706",
  },
];

/* ------------------------------------------------------------------ */
/* User Growth                                                        */
/* ------------------------------------------------------------------ */

const userGrowth = [
  8,
  10,
  9,
  13,
  12,
  16,
  15,
  19,
  18,
  22,
].map((value, index) => ({
  index,
  value,
}));

/* ------------------------------------------------------------------ */
/* Call Analytics                                                     */
/* ------------------------------------------------------------------ */

const callAnalytics = [
  {
    label: "Successful",
    value: "2.4k",
    percent: 92,
    color: "bg-emerald-500",
  },
  {
    label: "Missed",
    value: "120",
    percent: 18,
    color: "bg-rose-500",
  },
  {
    label: "Declined",
    value: "45",
    percent: 9,
    color: "bg-amber-400",
  },
];

/* ------------------------------------------------------------------ */
/* DAU Heatmap                                                        */
/* ------------------------------------------------------------------ */

const dauHeatmap = [
  [1, 2, 3, 4, 3, 2, 1],
  [2, 3, 4, 4, 3, 2, 1],
  [1, 2, 3, 3, 2, 1, 0],
  [0, 1, 2, 2, 1, 1, 0],
];

const heatmapShades = [
  "bg-indigo-50",
  "bg-indigo-100",
  "bg-indigo-200",
  "bg-indigo-400",
  "bg-indigo-600",
];

/* ------------------------------------------------------------------ */
/* Common Card                                                        */
/* ------------------------------------------------------------------ */

const Card = ({
  className = "",
  children,
}) => {
  return (
    <div
      className={`
        rounded-2xl
        border
        border-gray-100
        bg-white
        p-5
        shadow-sm
        ${className}
      `}
    >
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Stat Card                                                          */
/* ------------------------------------------------------------------ */

const StatCard = ({
  label,
  value,
  delta,
  icon: Icon,
  tint,
  color,
  spark,
}) => {
  const isPositive =
    delta.startsWith("+");

  const chartData = spark.map(
    (sparkValue, index) => ({
      index,
      value: sparkValue,
    })
  );

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">

      {/* Icon + Percentage */}
      <div className="flex items-center justify-between">
        <div
          className={`
            flex
            h-7
            w-7
            items-center
            justify-center
            rounded-lg
            ${tint}
          `}
        >
          <Icon className="h-3.5 w-3.5" />
        </div>

        <span
          className={`
            text-[11px]
            font-semibold
            ${
              isPositive
                ? "text-emerald-600"
                : "text-amber-600"
            }
          `}
        >
          {delta}
        </span>
      </div>

      {/* Value */}
      <p className="mt-2 text-sm font-bold text-gray-800">
        {value}
      </p>

      {/* Label */}
      <p className="truncate text-[11px] text-gray-400">
        {label}
      </p>

      {/* Sparkline */}
      <div className="mt-1 h-6">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <AreaChart data={chartData}>
            <defs>
              <linearGradient
                id={`spark-${label}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={color}
                  stopOpacity={0.4}
                />

                <stop
                  offset="100%"
                  stopColor={color}
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={1.5}
              fill={`url(#spark-${label})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

/* ================================================================== */
/* Overview Page                                                      */
/* ================================================================== */

const Overview = () => {
  const [range, setRange] =
    useState("Week");

  /*
    Logged-in admin comes from:

    API
        ↓
    LoginSaga
        ↓
    LOGIN_SUCCESS
        ↓
    LoginReducer
        ↓
    state.login.user
  */

  const admin = useSelector(
    (state) => state.login?.user
  );

  /*
    Backend admin object may contain:
    name / fullName / username

    We use fallback so UI never breaks.
  */

  const adminName =
    admin?.name ||
    admin?.fullName ||
    admin?.username ||
    "Admin";

  return (
    <div className="min-h-screen space-y-6 bg-[#f6f5fb] p-6">

      {/* ============================================================ */}
      {/* Breadcrumb                                                   */}
      {/* ============================================================ */}

      <div className="flex items-center gap-1.5 text-xs text-gray-400">
        <span>
          Admin
        </span>

        <ChevronRight className="h-3 w-3" />

        <span className="font-medium text-indigo-600">
          Dashboard
        </span>
      </div>

      {/* ============================================================ */}
      {/* Header                                                       */}
      {/* ============================================================ */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Good Morning, {adminName}
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            Comprehensive overview of LokalFrnd operations.
          </p>
        </div>

        <div className="flex items-center gap-3">

          {/* Download Report */}
          <button
            type="button"
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 shadow-sm transition hover:bg-gray-50"
          >
            <Download className="h-4 w-4" />

            Download Report
          </button>

          {/* Add User */}
          <button
            type="button"
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />

            Add New User
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* Statistics                                                   */}
      {/* ============================================================ */}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {statCards.map((stat) => (
          <StatCard
            key={stat.label}
            {...stat}
          />
        ))}
      </div>

      {/* ============================================================ */}
      {/* Revenue Section                                              */}
      {/* ============================================================ */}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">

        {/* Revenue Analytics */}
        <Card>

          <div className="mb-3 flex items-center justify-between">

            <h3 className="font-semibold text-gray-800">
              Revenue Analytics
            </h3>

            <div className="flex rounded-full bg-gray-50 p-1 text-xs font-medium">
              {Object.keys(
                revenueByRange
              ).map((rangeItem) => (
                <button
                  key={rangeItem}
                  type="button"
                  onClick={() =>
                    setRange(rangeItem)
                  }
                  className={`
                    rounded-full
                    px-3
                    py-1
                    transition
                    ${
                      range === rangeItem
                        ? "bg-indigo-600 text-white"
                        : "text-gray-500 hover:text-gray-700"
                    }
                  `}
                >
                  {rangeItem}
                </button>
              ))}
            </div>

          </div>

          <div className="h-52">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <LineChart
                data={
                  revenueByRange[range]
                }
              >
                <Tooltip
                  cursor={{
                    stroke: "#e5e7eb",
                  }}
                  contentStyle={{
                    borderRadius: 12,
                    border:
                      "1px solid #e5e7eb",
                    fontSize: 12,
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  dot={{
                    r: 3,
                    fill: "#4f46e5",
                    strokeWidth: 0,
                  }}
                  activeDot={{
                    r: 5,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

        </Card>

        {/* Revenue Category */}
        <Card>

          <h3 className="mb-3 font-semibold text-gray-800">
            Revenue by Category
          </h3>

          <div className="relative h-40">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <PieChart>
                <Pie
                  data={revenueByCategory}
                  dataKey="value"
                  innerRadius={48}
                  outerRadius={68}
                  paddingAngle={3}
                >
                  {revenueByCategory.map(
                    (item) => (
                      <Cell
                        key={item.name}
                        fill={item.color}
                      />
                    )
                  )}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

              <p className="text-lg font-bold text-gray-800">
                {
                  revenueByCategory[0]
                    .value
                }
                %
              </p>

              <p className="text-[11px] uppercase tracking-wide text-gray-400">
                Calls
              </p>

            </div>
          </div>

          <div className="mt-3 space-y-1.5">
            {revenueByCategory.map(
              (category) => (
                <div
                  key={category.name}
                  className="flex items-center justify-between text-sm"
                >

                  <span className="flex items-center gap-2 text-gray-500">

                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor:
                          category.color,
                      }}
                    />

                    {category.name}

                  </span>

                  <span className="font-medium text-gray-700">
                    {category.value}%
                  </span>

                </div>
              )
            )}
          </div>

        </Card>

      </div>

      {/* ============================================================ */}
      {/* Bottom Analytics                                             */}
      {/* ============================================================ */}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

        {/* User Growth */}
        <Card>

          <h3 className="font-semibold text-gray-800">
            User Growth
          </h3>

          <p className="mb-3 text-xs font-medium text-emerald-600">
            +1,200 new users today
          </p>

          <div className="h-28">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart
                data={userGrowth}
              >
                <Bar
                  dataKey="value"
                  radius={[
                    4,
                    4,
                    0,
                    0,
                  ]}
                  fill="#c7d2fe"
                  barSize={12}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

        </Card>

        {/* Call Analytics */}
        <Card>

          <h3 className="mb-4 font-semibold text-gray-800">
            Call Analytics
          </h3>

          <div className="space-y-4">

            {callAnalytics.map(
              (call) => (
                <div
                  key={call.label}
                >

                  <div className="mb-1.5 flex items-center justify-between text-sm">

                    <span className="text-gray-500">
                      {call.label}
                    </span>

                    <span className="font-semibold text-gray-700">
                      {call.value}
                    </span>

                  </div>

                  <div className="h-2 w-full rounded-full bg-gray-100">

                    <div
                      className={`
                        h-2
                        rounded-full
                        ${call.color}
                      `}
                      style={{
                        width:
                          `${call.percent}%`,
                      }}
                    />

                  </div>

                </div>
              )
            )}

          </div>

        </Card>

        {/* DAU Heatmap */}
        <Card>

          <h3 className="mb-4 font-semibold text-gray-800">
            DAU Heatmap
          </h3>

          <div className="space-y-1.5">

            {dauHeatmap.map(
              (row, rowIndex) => (

                <div
                  key={rowIndex}
                  className="flex gap-1.5"
                >

                  {row.map(
                    (
                      level,
                      columnIndex
                    ) => (

                      <div
                        key={
                          columnIndex
                        }
                        className={`
                          h-5
                          flex-1
                          rounded-md
                          ${
                            heatmapShades[
                              level
                            ]
                          }
                        `}
                      />

                    )
                  )}

                </div>

              )
            )}

          </div>

          <div className="mt-3 flex items-center gap-2 text-[11px] text-gray-400">

            <span>
              Low
            </span>

            <div className="h-1.5 flex-1 rounded-full bg-gradient-to-r from-indigo-50 to-indigo-600" />

            <span>
              High
            </span>

          </div>

        </Card>

      </div>

    </div>
  );
};

export default Overview;