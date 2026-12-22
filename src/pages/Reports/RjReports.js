import React, { useState } from "react";
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  Download,
  LayoutGrid,
  MoreHorizontal,
  Radio,
  RotateCw,
  Rows3,
  Search,
  SlidersHorizontal,
  Star,
  UserPlus,
  Wallet,
  Zap,
} from "lucide-react";

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import RjReportsModelbox from "./RjReportsModelbox";

/* =========================================================
   REUSABLE COMPONENTS
========================================================= */

const Card = ({ className = "", children }) => {
  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white ${className}`}
    >
      {children}
    </div>
  );
};

const IconTile = ({ icon, tone }) => {
  const tones = {
    indigo: "bg-indigo-600",
    violet: "bg-violet-600",
    amber: "bg-amber-800",
  };

  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white ${tones[tone]}`}
    >
      {icon}
    </div>
  );
};

const DeltaPill = ({ children, tone = "green" }) => {
  const tones = {
    green: "bg-emerald-50 text-emerald-600",
    indigo: "bg-indigo-50 text-indigo-600",
  };

  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
};

const TopStat = ({
  icon,
  tone,
  delta,
  deltaTone,
  label,
  value,
}) => {
  return (
    <Card className="px-4 py-4">
      <div className="flex items-start justify-between">
        <IconTile icon={icon} tone={tone} />

        <DeltaPill tone={deltaTone}>
          {delta}
        </DeltaPill>
      </div>

      <p className="mt-3 text-xs font-medium tracking-wide text-gray-400">
        {label}
      </p>

      <p className="text-lg font-semibold text-gray-900">
        {value}
      </p>
    </Card>
  );
};

const CategoryPill = ({ category }) => {
  const tones = {
    Astrology: "bg-amber-50 text-amber-600",
    Dating: "bg-violet-50 text-violet-600",
    Spiritual: "bg-indigo-50 text-indigo-600",
  };

  return (
    <span
      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${tones[category]}`}
    >
      {category}
    </span>
  );
};

const StatusPill = ({ status }) => {
  const tones = {
    Online: "bg-emerald-50 text-emerald-600",
    Busy: "bg-red-50 text-red-500",
    Offline: "bg-blue-50 text-blue-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${tones[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
};

const DonutRing = ({
  segments,
  size = 90,
}) => {
  let cumulative = 0;

  const gradientParts = segments.map((segment) => {
    const start = cumulative;
    cumulative += segment.percent;

    return `${segment.color} ${start}% ${cumulative}%`;
  });

  return (
    <div
      className="relative shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        background: `conic-gradient(${gradientParts.join(", ")})`,
      }}
    >
      <div
        className="absolute rounded-full bg-white"
        style={{
          inset: size * 0.22,
        }}
      />
    </div>
  );
};

const PeakHoursBars = ({ values }) => {
  const max = Math.max(...values);

  return (
    <div className="flex h-20 items-end gap-1">
      {values.map((value, index) => {
        const intensity = value / max;

        const color =
          intensity > 0.85
            ? "#4F46E5"
            : intensity > 0.55
              ? "#8B87E8"
              : "#D9D7F7";

        return (
          <div
            key={index}
            className="w-2 rounded-t-sm"
            style={{
              height: `${(value / max) * 100}%`,
              backgroundColor: color,
            }}
          />
        );
      })}
    </div>
  );
};

/* =========================================================
   DATA
========================================================= */

const earningsTrend = [
  { day: "Mon", value: 32 },
  { day: "Tue", value: 50 },
  { day: "Wed", value: 42 },
  { day: "Thu", value: 65 },
  { day: "Fri", value: 78 },
  { day: "Sat", value: 58 },
  { day: "Sun", value: 100 },
];

const peakHours = [
  12,
  18,
  22,
  30,
  45,
  62,
  85,
  92,
  88,
  70,
  50,
  34,
  26,
  18,
  12,
];

const distribution = [
  {
    label: "Astrology",
    percent: 45,
    color: "#4F46E5",
  },
  {
    label: "Dating",
    percent: 30,
    color: "#8B5CF6",
  },
  {
    label: "Spiritual",
    percent: 25,
    color: "#92400E",
  },
];

const rjRows = [
  {
    id: "#RJ-8842",
    name: "Priya Sharma",

    languages:
      "HINDI, ENGLISH, PUNJABI",

    photo:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&crop=faces",

    categories: [
      "Astrology",
      "Spiritual",
    ],

    hours: "8.5h",
    calls: "1,240",
    completion: "98%",
    rating: "4.9",
    earnings: "₹84,200",
    status: "Online",

    revenueGrowth: "+24.8%",

    performance: [
      { label: "Day 1", value: 35 },
      { label: "Day 2", value: 48 },
      { label: "Day 3", value: 44 },
      { label: "Day 4", value: 61 },
      { label: "Day 5", value: 72 },
      { label: "Day 6", value: 84 },
    ],
  },

  {
    id: "#RJ-7721",
    name: "Amit Verma",

    languages:
      "HINDI, MARATHI",

    photo:
      "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=200&h=200&fit=crop&crop=faces",

    categories: [
      "Dating",
    ],

    hours: "6.2h",
    calls: "950",
    completion: "92%",
    rating: "4.7",
    earnings: "₹52,400",
    status: "Busy",

    revenueGrowth: "+18.4%",

    performance: [
      { label: "Day 1", value: 28 },
      { label: "Day 2", value: 37 },
      { label: "Day 3", value: 49 },
      { label: "Day 4", value: 43 },
      { label: "Day 5", value: 60 },
      { label: "Day 6", value: 70 },
    ],
  },

  {
    id: "#RJ-3349",
    name: "Neha Kapur",

    languages:
      "ENGLISH, BENGALI",

    photo:
      "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200&h=200&fit=crop&crop=faces",

    categories: [
      "Astrology",
    ],

    hours: "4.8h",
    calls: "620",
    completion: "85%",
    rating: "4.8",
    earnings: "₹31,000",
    status: "Offline",

    revenueGrowth: "+11.6%",

    performance: [
      { label: "Day 1", value: 22 },
      { label: "Day 2", value: 30 },
      { label: "Day 3", value: 28 },
      { label: "Day 4", value: 39 },
      { label: "Day 5", value: 47 },
      { label: "Day 6", value: 54 },
    ],
  },
];

const languages = [
  "English",
  "Hindi",
  "Tamil",
  "Telugu",
];

/* =========================================================
   TABLE COLUMNS
========================================================= */

const rjColumns = [
  {
    key: "id",
    label: "RJ ID",
    width: "80px",

    render: (row) => (
      <span className="font-medium text-indigo-600">
        {row.id}
      </span>
    ),
  },

  {
    key: "profile",
    label: "RJ Profile",
    width: "1.3fr",

    render: (row) => (
      <div className="flex items-center gap-2.5">
        <img
          src={row.photo}
          alt={row.name}
          className="h-9 w-9 shrink-0 rounded-full object-cover"
        />

        <div>
          <p className="text-sm font-medium text-gray-800">
            {row.name}
          </p>

          <p className="text-[10px] font-medium tracking-wide text-gray-400">
            {row.languages}
          </p>
        </div>
      </div>
    ),
  },

  {
    key: "categories",
    label: "Categories",
    width: "1.1fr",

    render: (row) => (
      <div className="flex flex-wrap gap-1">
        {row.categories.map((category) => (
          <CategoryPill
            key={category}
            category={category}
          />
        ))}
      </div>
    ),
  },

  {
    key: "hours",
    label: "Daily Avg Hrs",
    width: "90px",

    render: (row) => (
      <span className="text-gray-700">
        {row.hours}
      </span>
    ),
  },

  {
    key: "calls",
    label: "Total Calls",
    width: "90px",

    render: (row) => (
      <div>
        <p className="font-semibold text-gray-800">
          {row.calls}
        </p>

        <p className="text-[10px] text-emerald-500">
          {row.completion} completion
        </p>
      </div>
    ),
  },

  {
    key: "rating",
    label: "Rating",
    width: "70px",

    render: (row) => (
      <span className="flex items-center gap-1 text-gray-700">
        {row.rating}

        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
      </span>
    ),
  },

  {
    key: "earnings",
    label: "Earnings",
    width: "90px",

    render: (row) => (
      <span className="font-semibold text-gray-800">
        {row.earnings}
      </span>
    ),
  },

  {
    key: "status",
    label: "Status",
    width: "90px",

    render: (row) => (
      <StatusPill status={row.status} />
    ),
  },

  {
    key: "action",
    label: "Action",
    width: "50px",
    align: "right",

    render: () => (
      <button
        type="button"
        className="rounded-md p-1 text-gray-300 transition hover:bg-gray-100 hover:text-gray-500"
        aria-label="More actions"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
    ),
  },
];

/* =========================================================
   PAGE
========================================================= */

const RjReports = () => {
  const [trendTab, setTrendTab] =
    useState("revenue");

  const [selectedLangs, setSelectedLangs] =
    useState(["English"]);

  const [page, setPage] =
    useState(1);

  /* Selected RJ for modelbox */
  const [selectedRJ, setSelectedRJ] =
    useState(null);

  const toggleLang = (language) => {
    setSelectedLangs((current) =>
      current.includes(language)
        ? current.filter(
            (item) =>
              item !== language
          )
        : [
            ...current,
            language,
          ]
    );
  };

  const handleQuickPayout = (rj) => {
    console.log(
      "Quick payout:",
      rj
    );

    /*
      API example:

      await axios.post(
        `/api/rjs/${rj.id}/quick-payout`
      );
    */
  };

  const handleSuspendRJ = (rj) => {
    console.log(
      "Suspend RJ:",
      rj
    );

    /*
      API example:

      await axios.patch(
        `/api/rjs/${rj.id}`,
        {
          status: "Suspended",
        }
      );
    */

    setSelectedRJ(null);
  };

  return (
    <>
      <div className="min-h-screen bg-[#F7F7FB] px-6 py-5 font-sans text-gray-900">
        {/* =================================================
            TOP BAR
        ================================================= */}

        <div className="mb-5 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <span>
                Dashboard
              </span>

              <ChevronRight className="h-3 w-3" />

              <span>
                Reports
              </span>

              <ChevronRight className="h-3 w-3" />

              <span className="font-semibold text-indigo-600">
                RJ Reports
              </span>
            </div>

            <h1 className="mt-1 text-lg font-semibold text-gray-900">
              RJ Reports &amp; Analytics
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-indigo-50/60 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-indigo-50"
            >
              <SlidersHorizontal className="h-4 w-4" />

              Advanced Filters
            </button>

            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-indigo-50/60 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-indigo-50"
            >
              <Calendar className="h-4 w-4" />

              Last 30 Days
            </button>

            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              <Download className="h-4 w-4" />

              Export

              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* =================================================
            TOP STAT CARDS
        ================================================= */}

        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <TopStat
            icon={
              <UserPlus className="h-5 w-5" />
            }
            tone="indigo"
            delta="↗ 5.2%"
            deltaTone="green"
            label="TOTAL REGISTERED RJS"
            value="12,450"
          />

          <TopStat
            icon={
              <Zap className="h-5 w-5" />
            }
            tone="violet"
            delta="↗ 3.8%"
            deltaTone="green"
            label="ACTIVE RJS"
            value="8,560"
          />

          <TopStat
            icon={
              <Radio className="h-5 w-5" />
            }
            tone="amber"
            delta="Peak State"
            deltaTone="indigo"
            label="ONLINE RJS (NOW)"
            value="1,240"
          />

          <TopStat
            icon={
              <Wallet className="h-5 w-5" />
            }
            tone="indigo"
            delta="↗ 15%"
            deltaTone="green"
            label="TOTAL RJ EARNINGS"
            value="₹42.8L"
          />
        </div>

        {/* =================================================
            SECONDARY STAT CARDS
        ================================================= */}

        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="px-4 py-4">
            <p className="text-sm text-gray-500">
              Verified RJs
            </p>

            <p className="mt-1 flex items-baseline gap-1.5 text-lg font-semibold text-gray-900">
              10,150

              <span className="text-sm font-normal text-gray-400">
                (81.5%)
              </span>
            </p>

            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-indigo-600"
                style={{
                  width: "81.5%",
                }}
              />
            </div>
          </Card>

          <Card className="px-4 py-4">
            <p className="text-sm text-gray-500">
              New RJs This Month
            </p>

            <p className="mt-1 text-lg font-semibold text-gray-900">
              420
            </p>

            <p className="mt-1 text-xs font-medium text-emerald-600">
              ↑ 12% from last month
            </p>
          </Card>

          <Card className="px-4 py-4">
            <p className="text-sm text-gray-500">
              Total Calls Handled
            </p>

            <p className="mt-1 text-lg font-semibold text-gray-900">
              156K
            </p>

            <p className="mt-1 text-xs font-medium text-emerald-600">
              ↗ +12% spike
            </p>
          </Card>

          <Card className="px-4 py-4">
            <p className="text-sm text-gray-500">
              Average RJ Rating
            </p>

            <div className="mt-1 flex items-center gap-1.5">
              <span className="text-lg font-semibold text-gray-900">
                4.8
              </span>

              <span className="flex text-amber-400">
                {Array.from({
                  length: 5,
                }).map((_, index) => (
                  <Star
                    key={index}
                    className="h-3.5 w-3.5 fill-amber-400"
                  />
                ))}
              </span>
            </div>

            <p className="mt-1 text-xs text-gray-400">
              Based on 45k reviews
            </p>
          </Card>
        </div>

        {/* =================================================
            SEARCH / FILTER + EARNINGS
        ================================================= */}

        <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Card className="px-5 py-4">
            <h3 className="text-sm font-semibold text-gray-800">
              Search &amp; Filter
            </h3>

            <p className="mb-1.5 mt-4 text-xs text-gray-400">
              Search RJ
            </p>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-300" />

              <input
                type="text"
                placeholder="ID, Name, or Phone..."
                className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-sm text-gray-600 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <p className="mb-1.5 text-xs text-gray-400">
                  Status
                </p>

                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600"
                >
                  All Status

                  <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                </button>
              </div>

              <div>
                <p className="mb-1.5 text-xs text-gray-400">
                  Category
                </p>

                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600"
                >
                  All

                  <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                </button>
              </div>
            </div>

            <p className="mb-1.5 mt-4 text-xs text-gray-400">
              Languages
            </p>

            <div className="flex flex-wrap gap-1.5">
              {languages.map(
                (language) => (
                  <button
                    key={language}
                    type="button"
                    onClick={() =>
                      toggleLang(
                        language
                      )
                    }
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      selectedLangs.includes(
                        language
                      )
                        ? "bg-indigo-100 text-indigo-600"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {language}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              className="mt-5 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              Apply 24 Filters
            </button>
          </Card>

          <Card className="px-5 pb-3 pt-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-800">
                RJ Earnings Trend
              </h3>

              <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
                <button
                  type="button"
                  onClick={() =>
                    setTrendTab(
                      "revenue"
                    )
                  }
                  className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                    trendTab ===
                    "revenue"
                      ? "bg-indigo-100 text-indigo-600"
                      : "text-gray-500"
                  }`}
                >
                  Revenue
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setTrendTab(
                      "payouts"
                    )
                  }
                  className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                    trendTab ===
                    "payouts"
                      ? "bg-indigo-100 text-indigo-600"
                      : "text-gray-500"
                  }`}
                >
                  Payouts
                </button>
              </div>
            </div>

            <div className="mt-4 h-64">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={
                    earningsTrend
                  }
                  barCategoryGap="35%"
                >
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fontSize: 11,
                      fill: "#9CA3AF",
                    }}
                  />

                  <Tooltip
                    cursor={{
                      fill:
                        "rgba(79,70,229,0.06)",
                    }}
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 8,
                      border:
                        "1px solid #E5E7EB",
                    }}
                  />

                  <Bar
                    dataKey="value"
                    radius={[
                      4,
                      4,
                      0,
                      0,
                    ]}
                  >
                    {earningsTrend.map(
                      (
                        entry,
                        index
                      ) => (
                        <Cell
                          key={
                            entry.day
                          }
                          fill={
                            index ===
                            earningsTrend.length -
                              1
                              ? "#4F46E5"
                              : "#D9D7F7"
                          }
                        />
                      )
                    )}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* =================================================
            PRODUCTIVITY
        ================================================= */}

        <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Card className="border-2 border-indigo-400 px-5 py-4">
            <p className="text-xs font-semibold tracking-wide text-gray-500">
              PRODUCTIVITY SNAPSHOT
            </p>

            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-gray-500">
                Avg Online Hours
              </span>

              <span className="font-semibold text-gray-800">
                6.2h / day
              </span>
            </div>

            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-gray-500">
                Avg Call Duration
              </span>

              <span className="font-semibold text-gray-800">
                12m 45s
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-sm text-gray-500">
                Productivity Score
              </span>

              <span className="text-sm font-bold text-emerald-600">
                92/100
              </span>
            </div>

            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{
                  width: "92%",
                }}
              />
            </div>
          </Card>

          <Card className="px-5 py-4">
            <p className="text-xs font-semibold tracking-wide text-gray-500">
              CATEGORY DISTRIBUTION
            </p>

            <div className="mt-4 flex items-center gap-5">
              <DonutRing
                segments={
                  distribution
                }
              />

              <div className="space-y-2">
                {distribution.map(
                  (item) => (
                    <div
                      key={
                        item.label
                      }
                      className="flex items-center gap-2 text-sm"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor:
                            item.color,
                        }}
                      />

                      <span className="font-medium text-gray-700">
                        {item.label}
                      </span>

                      <span className="text-gray-400">
                        (
                        {
                          item.percent
                        }
                        %)
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          </Card>

          <Card className="px-5 py-4">
            <p className="text-xs font-semibold tracking-wide text-gray-500">
              PEAK ONLINE HOURS
            </p>

            <div className="mt-4">
              <PeakHoursBars
                values={
                  peakHours
                }
              />

              <div className="mt-2 flex justify-between text-[10px] text-gray-400">
                <span>
                  12 AM
                </span>

                <span>
                  12 PM
                </span>

                <span>
                  11 PM
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* =================================================
            RJ MASTER REPORT
        ================================================= */}

        <Card className="px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">
                RJ Master Report
              </h3>

              <p className="text-xs text-gray-400">
                Real-time performance metrics for 12,450 RJs
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
                <button
                  type="button"
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-indigo-600 shadow-sm"
                  aria-label="Row view"
                >
                  <Rows3 className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-gray-400"
                  aria-label="Grid view"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
              >
                <RotateCw className="h-3.5 w-3.5" />

                Refresh Data
              </button>
            </div>
          </div>

          {/* CLICK ROW => OPEN MODEL BOX */}

          <DataTable
            columns={
              rjColumns
            }
            data={
              rjRows
            }
            rowKey="id"
            onRowClick={(
              row
            ) =>
              setSelectedRJ(
                row
              )
            }
            bordered={false}
            stickyHeader={false}
            className="mt-3"
          />

          <TablePagination
            compact
            showPageNumbers
            rangeWord="to"
            page={page}
            pageSize={25}
            totalItems={12450}
            itemLabel="entries"
            onPageChange={
              setPage
            }
          />
        </Card>
      </div>

      {/* =================================================
          RJ DETAILS MODEL BOX
      ================================================= */}

      <RjReportsModelbox
        isOpen={
          Boolean(
            selectedRJ
          )
        }
        rj={
          selectedRJ
        }
        onClose={() =>
          setSelectedRJ(
            null
          )
        }
        onQuickPayout={
          handleQuickPayout
        }
        onSuspend={
          handleSuspendRJ
        }
      />
    </>
  );
};

export default RjReports;