import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { getAllPages } from "../../api/ReportApi";
import {
  BadgeCheck,
  Calendar,
  CalendarDays,
  ChevronDown,
  Coins,
  Gem,
  MapPin,
  Radio,
  RotateCcw,
  Search,
  SlidersHorizontal,
  UserPlus,
  Users2,
  Zap,
} from "lucide-react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import UserReportsModelbox from "./UserReportsModelbox";

/* =========================================================
   REUSABLE UI
========================================================= */

const Card = ({ className = "", children }) => (
  <div
    className={`rounded-xl border border-gray-200 bg-white ${className}`}
  >
    {children}
  </div>
);

const Sparkline = ({ points, color }) => {
  const width = 100;
  const height = 34;
  const step = width / (points.length - 1);

  const path = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${(index * step).toFixed(
          1
        )} ${(height - (point / 100) * height).toFixed(1)}`
    )
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mt-1 h-8 w-full"
      preserveAspectRatio="none"
    >
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const IconCircle = ({ icon, tone }) => {
  const tones = {
    indigo: "bg-indigo-100 text-indigo-500",
    violet: "bg-violet-100 text-violet-500",
    green: "bg-emerald-100 text-emerald-500",
    amber: "bg-amber-100 text-amber-600",
    blue: "bg-blue-100 text-blue-500",
    orange: "bg-orange-100 text-orange-500",
  };

  return (
    <div
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${tones[tone]}`}
    >
      {icon}
    </div>
  );
};

const DonutRing = ({
  segments,
  size = 100,
  centerLabel,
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
      <div className="absolute inset-[20%] flex items-center justify-center rounded-full bg-white text-base font-bold text-gray-800">
        {centerLabel}
      </div>
    </div>
  );
};

const LangBar = ({
  label,
  percent,
  color,
}) => (
  <div>
    <div className="mb-1 flex items-center justify-between text-xs font-semibold text-gray-700">
      <span>{label}</span>
      <span>{percent}%</span>
    </div>

    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
      <div
        className="h-full rounded-full"
        style={{
          width: `${percent}%`,
          backgroundColor: color,
        }}
      />
    </div>
  </div>
);

const EngagementTile = ({
  label,
  value,
  color,
}) => (
  <div className="rounded-lg bg-indigo-50/50 px-3 py-3 text-center">
    <p className="text-[9px] font-semibold tracking-wide text-gray-400">
      {label}
    </p>

    <p
      className="mt-1 text-sm font-bold"
      style={{ color }}
    >
      {value}
    </p>
  </div>
);

const FunnelBar = ({
  label,
  percent,
  color,
  textColor = "text-white",
}) => (
  <div
    className={`flex items-center rounded-md px-3 py-2 text-xs font-semibold ${textColor}`}
    style={{
      width: `${percent}%`,
      backgroundColor: color,
    }}
  >
    {label} ({percent}%)
  </div>
);

const SubscriptionPill = ({ tier }) => {
  const tones = {
    PREMIUM:
      "bg-violet-50 text-violet-600",
    "VIP ELITE":
      "bg-purple-50 text-purple-600",
    FREE:
      "bg-gray-100 text-gray-500",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
        tones[tier] || tones.FREE
      }`}
    >
      {tier}
    </span>
  );
};

/* =========================================================
   CHART DATA
========================================================= */








/* =========================================================
   USER DATA
   Each user contains their own modal details
========================================================= */


/* =========================================================
   TABLE COLUMNS
========================================================= */

const userColumns = [
  {
    key: "userId",

    label: "User ID",

    width: "90px",

    render: (row) => (
      <span className="font-semibold text-indigo-600">
        {row.userId}
      </span>
    ),
  },

  {
    key: "profile",

    label: "Profile",

    width: "1.3fr",

    render: (row) => (
      <div className="flex items-center gap-2.5">
        {row.photo ? (
          <img
            src={row.photo}
            alt={row.name}
            className="h-9 w-9 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-400">
            <Users2 className="h-4 w-4" />
          </div>
        )}

        <div>
          <p className="text-sm font-medium text-gray-800">
            {row.name}
          </p>

          <p className="text-xs text-gray-400">
            {row.email}
          </p>
        </div>
      </div>
    ),
  },

  {
    key: "demographics",

    label: "Demographics",

    width: "1fr",

    render: (row) => (
      <div>
        <p className="text-sm text-gray-700">
          {row.gender}, {row.age}
        </p>

        <p className="text-xs text-gray-400">
          {row.city}
        </p>
      </div>
    ),
  },

  {
    key: "regDate",

    label: "Reg. Date",

    width: "100px",

    render: (row) => (
      <span className="text-sm text-gray-600">
        {row.regDate}
      </span>
    ),
  },

  {
    key: "wallet",

    label: "Wallet / Coins",

    width: "120px",

    render: (row) => (
      <div>
        <p
          className={`text-sm font-semibold ${
            row.walletAmount ===
            "₹0.00"
              ? "text-gray-400"
              : "text-emerald-600"
          }`}
        >
          {row.walletAmount}
        </p>

        <p className="flex items-center gap-1 text-xs text-amber-600">
          <Coins className="h-3 w-3" />

          {row.coins}
        </p>
      </div>
    ),
  },

  {
    key: "subscription",

    label: "Subscription",

    width: "110px",

    render: (row) => (
      <SubscriptionPill
        tier={
          row.subscription
        }
      />
    ),
  },

  {
    key: "status",

    label: "Status",

    width: "90px",

    render: (row) => (
      <span className="flex items-center gap-1.5 text-sm text-emerald-600">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

        {row.status}
      </span>
    ),
  },
];

/* =========================================================
   PAGE
========================================================= */

const UserReports = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    getAllPages("users", "users")
      .then(setUsers)
      .catch((e) => toast.error(e.response?.data?.message || e.message));
  }, []);

  const colors = ["#4F46E5", "#8B5CF6", "#F59E0B", "#10B981", "#CBD5E1"];
  // counts per value, biggest first
  const group = (read) => Object.entries(users.reduce((map, u) => {
    [read(u)].flat().filter(Boolean).forEach((key) => { map[key] = (map[key] || 0) + 1; });
    return map;
  }, {})).sort((a, b) => b[1] - a[1]);
  const share = (list) => list.map(([key, n], i) => ({ label: key, percent: Math.round((n / users.length) * 100), color: colors[i % colors.length] }));

  const gender = share(group((u) => u.gender));
  const languages = share(group((u) => u.languages || []).slice(0, 5));
  const regions = group((u) => u.state?.toUpperCase()).slice(0, 5).map(([state, n]) => ({ state, value: String(n) }));
  const subscriptionMix = group((u) => u.subscription || "Free").map(([key, n], i) => ({ label: key, value: String(n), color: colors[i % colors.length] }));
  const engagement = [];
  const funnel = [];
  const trendData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(Date.now() - (29 - i) * 86400000);
    const day = date.toDateString();
    return {
      day: String(date.getDate()),
      registrations: users.filter((u) => new Date(u.registeredAt).toDateString() === day).length,
      dau: users.filter((u) => u.lastActiveAt && new Date(u.lastActiveAt).toDateString() === day).length,
    };
  });
  const userRows = users.slice(0, 10).map((u) => ({
    id: u.id, userId: u.displayCode, name: u.fullName, email: u.email || "-", photo: u.avatarUrl || "",
    gender: u.gender || "-", city: u.city || "-", regDate: new Date(u.registeredAt).toLocaleDateString("en-IN"),
    age: u.dateOfBirth ? Math.floor((Date.now() - new Date(u.dateOfBirth)) / 31557600000) : "-",
    walletAmount: `₹${Number(u.wallet?.balance || 0).toLocaleString("en-IN")}`, coins: u.wallet?.coins ?? 0,
    subscription: u.subscription || "Free", status: u.status,
  }));

  const [
    page,
    setPage,
  ] = useState(1);

  const [
    pageSize,
    setPageSize,
  ] = useState(25);

  const [
    selectedUser,
    setSelectedUser,
  ] = useState(null);

  const [
    search,
    setSearch,
  ] = useState("");

  const filteredUsers =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      if (!query) {
        return userRows;
      }

      return userRows.filter(
        (user) =>
          user.name
            .toLowerCase()
            .includes(query) ||
          user.userId
            .toLowerCase()
            .includes(query) ||
          user.email
            .toLowerCase()
            .includes(query)
      );
    }, [search, userRows]);

  const handleManageAccess = (
    user
  ) => {
    console.log(
      "Manage access:",
      user
    );
  };

  const handleSendMessage = (
    user
  ) => {
    console.log(
      "Send message:",
      user
    );
  };

  const handleSuspend = (
    user
  ) => {
    console.log(
      "Suspend account:",
      user
    );

    setSelectedUser(
      null
    );
  };

  const handleViewTransactions = (
    user
  ) => {
    console.log(
      "View transactions:",
      user
    );
  };

  return (
    <>
      <div className="min-h-screen bg-[#F7F7FB] px-6 py-5 font-sans text-gray-900">
        {/* =================================================
            TOP BAR
        ================================================= */}

        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              <Calendar className="h-4 w-4" />

              Last 30 Days

              <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
            </button>

            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              <SlidersHorizontal className="h-4 w-4" />

              Advanced Filters
            </button>
          </div>

          <span className="text-xs italic text-gray-400">
            Data updated: Just now
          </span>
        </div>

        {/* =================================================
            STAT CARDS ROW 1
        ================================================= */}

        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="px-4 py-3.5">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold tracking-wide text-gray-400">
                TOTAL REGISTERED
              </p>

              <IconCircle
                icon={
                  <Users2 className="h-4 w-4" />
                }
                tone="indigo"
              />
            </div>

            <p className="text-lg font-bold text-gray-900">
              {users.length}
            </p>

            <p className="text-xs font-medium text-emerald-600">
              ↗ +12.5%
            </p>

            <Sparkline
              points={[
                30,
                45,
                25,
                55,
                35,
                60,
                50,
              ]}
              color="#8B87E8"
            />
          </Card>

          <Card className="px-4 py-3.5">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold tracking-wide text-gray-400">
                ACTIVE USERS
              </p>

              <IconCircle
                icon={
                  <Zap className="h-4 w-4" />
                }
                tone="violet"
              />
            </div>

            <p className="text-lg font-bold text-gray-900">
              {users.filter((u) => u.status === "active").length}
            </p>

            <p className="text-xs font-medium text-emerald-600">
              ↗ +5.2%
            </p>

            <Sparkline
              points={[
                40,
                55,
                30,
                50,
                65,
                45,
                60,
              ]}
              color="#A78BFA"
            />
          </Card>

          <Card className="bg-indigo-50/70 px-4 py-3.5">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold tracking-wide text-gray-500">
                ONLINE USERS
              </p>

              <IconCircle
                icon={
                  <Radio className="h-4 w-4" />
                }
                tone="green"
              />
            </div>

            <p className="text-lg font-bold text-gray-900">
              {users.filter((u) => new Date(u.registeredAt).toDateString() === new Date().toDateString()).length}
            </p>

            <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

              Live pulse monitoring
            </p>
          </Card>

          <Card className="px-4 py-3.5">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold tracking-wide text-gray-400">
                PREMIUM USERS
              </p>

              <IconCircle
                icon={
                  <Gem className="h-4 w-4" />
                }
                tone="amber"
              />
            </div>

            <p className="text-lg font-bold text-gray-900">
              {users.filter((u) => u.verificationStatus === "verified").length}
            </p>

            <p className="text-xs font-medium text-emerald-600">
              ↗ +22.1%
            </p>

            <Sparkline
              points={[
                20,
                30,
                25,
                45,
                40,
                60,
                75,
              ]}
              color="#B45309"
            />
          </Card>
        </div>

        {/* =================================================
            STAT CARDS ROW 2
        ================================================= */}

        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="px-4 py-3.5">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold tracking-wide text-gray-400">
                RETENTION RATE
              </p>

              <IconCircle
                icon={
                  <RotateCcw className="h-4 w-4" />
                }
                tone="amber"
              />
            </div>

            <p className="text-lg font-bold text-gray-900">
              78.4%
            </p>

            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-indigo-600"
                style={{
                  width:
                    "0%",
                }}
              />
            </div>
          </Card>

          <Card className="px-4 py-3.5">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold tracking-wide text-gray-400">
                VERIFIED USERS
              </p>

              <IconCircle
                icon={
                  <BadgeCheck className="h-4 w-4" />
                }
                tone="blue"
              />
            </div>

            <p className="text-lg font-bold text-gray-900">
              {users.length}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              80.6% of total user base
            </p>
          </Card>

          <Card className="px-4 py-3.5">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold tracking-wide text-gray-400">
                AVG DAU
              </p>

              <IconCircle
                icon={
                  <CalendarDays className="h-4 w-4" />
                }
                tone="orange"
              />
            </div>

            <p className="text-lg font-bold text-gray-900">
              —
            </p>

            <p className="text-xs font-medium text-red-500">
              ↘ -2.4%
            </p>
          </Card>

          <Card className="px-4 py-3.5">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold tracking-wide text-gray-400">
                NEW USERS TODAY
              </p>

              <IconCircle
                icon={
                  <UserPlus className="h-4 w-4" />
                }
                tone="indigo"
              />
            </div>

            <p className="text-lg font-bold text-gray-900">
              3,240
            </p>

            <div className="mt-2 flex items-center -space-x-1.5">
              {[
                "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=60&h=60&fit=crop&crop=faces",
                "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=60&h=60&fit=crop&crop=faces",
                "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=60&h=60&fit=crop&crop=faces",
              ].map(
                (
                  src
                ) => (
                  <img
                    key={
                      src
                    }
                    src={
                      src
                    }
                    alt=""
                    className="h-5 w-5 rounded-full border-2 border-white object-cover"
                  />
                )
              )}

              <span className="flex h-5 items-center rounded-full bg-gray-100 px-1.5 text-[9px] font-semibold text-gray-500">
                +3k
              </span>
            </div>
          </Card>
        </div>

        {/* =================================================
            TREND + DISTRIBUTION
        ================================================= */}

        <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Card className="px-5 pb-4 pt-4 lg:col-span-2">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-800">
                  Daily User Growth &amp; DAU Trend
                </h3>

                <p className="text-xs text-gray-400">
                  Correlation between new signups and daily active usage
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs font-medium text-indigo-600">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-600" />

                  Registrations
                </span>

                <span className="flex items-center gap-1.5 text-violet-600">
                  <span className="h-2 w-2 rounded-full bg-violet-500" />

                  DAU
                </span>
              </div>
            </div>

            <div className="mt-4 h-56">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <LineChart
                  data={
                    trendData
                  }
                >
                  <XAxis
                    dataKey="day"
                    hide
                  />

                  <Tooltip
                    contentStyle={{
                      fontSize:
                        12,
                      borderRadius:
                        8,
                      border:
                        "1px solid #E5E7EB",
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="registrations"
                    stroke="#4F46E5"
                    strokeWidth={
                      2
                    }
                    dot={
                      false
                    }
                  />

                  <Line
                    type="monotone"
                    dataKey="dau"
                    stroke="#8B5CF6"
                    strokeWidth={
                      2
                    }
                    dot={
                      false
                    }
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="px-5 py-4">
              <h3 className="mb-4 text-sm font-semibold text-gray-800">
                Gender Distribution
              </h3>

              <div className="flex items-center gap-5">
                <DonutRing
                  segments={
                    gender
                  }
                  centerLabel={String(users.length)}
                />

                <div className="space-y-2 text-sm">
                  {gender.map(
                    (
                      item
                    ) => (
                      <div
                        key={
                          item.label
                        }
                        className="flex items-center gap-1.5"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor:
                              item.color,
                          }}
                        />

                        <span className="font-medium text-gray-700">
                          {
                            item.label
                          }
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
              <h3 className="mb-3 text-sm font-semibold text-gray-800">
                Top Languages
              </h3>

              <div className="space-y-3">
                {languages.map(
                  (
                    language
                  ) => (
                    <LangBar
                      key={
                        language.label
                      }
                      {...language}
                    />
                  )
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* =================================================
            REGIONAL + ENGAGEMENT
        ================================================= */}

        <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card className="px-5 py-4">
            <h3 className="mb-3 text-sm font-semibold text-gray-800">
              Regional Presence (India)
            </h3>

            <div className="relative h-40 w-full overflow-hidden rounded-lg bg-emerald-50">
              <img
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=600&h=300&fit=crop"
                alt="India map"
                className="h-full w-full object-cover opacity-80"
              />

              <MapPin className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 fill-indigo-600 text-indigo-600" />
            </div>

            <div className="mt-3 grid grid-cols-3 text-center">
              {regions.map(
                (
                  region
                ) => (
                  <div
                    key={
                      region.state
                    }
                  >
                    <p className="text-[10px] font-medium tracking-wide text-gray-400">
                      {
                        region.state
                      }
                    </p>

                    <p className="text-sm font-bold text-indigo-600">
                      {
                        region.value
                      }
                    </p>
                  </div>
                )
              )}
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="px-5 py-4">
              <h3 className="mb-3 text-sm font-semibold text-gray-800">
                Engagement Behavior
              </h3>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {engagement.map(
                  (
                    item
                  ) => (
                    <EngagementTile
                      key={
                        item.label
                      }
                      {...item}
                    />
                  )
                )}
              </div>
            </Card>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Card className="px-5 py-4">
                <h3 className="mb-3 text-sm font-semibold text-gray-800">
                  Subscription Mix
                </h3>

                <div className="space-y-2.5">
                  {subscriptionMix.map(
                    (
                      item
                    ) => (
                      <div
                        key={
                          item.label
                        }
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="flex items-center gap-1.5 text-gray-600">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor:
                                item.color,
                            }}
                          />

                          {
                            item.label
                          }
                        </span>

                        <span className="font-semibold text-gray-800">
                          {
                            item.value
                          }
                        </span>
                      </div>
                    )
                  )}
                </div>
              </Card>

              <Card className="px-5 py-4">
                <h3 className="mb-3 text-sm font-semibold text-gray-800">
                  Activation Funnel
                </h3>

                <div className="space-y-1.5">
                  {funnel.map(
                    (
                      item
                    ) => (
                      <FunnelBar
                        key={
                          item.label
                        }
                        {...item}
                      />
                    )
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* =================================================
            DETAILED USER REPORTS
        ================================================= */}

        <Card className="px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-gray-800">
              Detailed User Reports
            </h3>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-300" />

                <input
                  type="text"
                  value={
                    search
                  }
                  onChange={(
                    event
                  ) => {
                    setSearch(
                      event
                        .target
                        .value
                    );

                    setPage(
                      1
                    );
                  }}
                  placeholder="Search by name or ID..."
                  className="w-56 rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-sm text-gray-600 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-50"
                aria-label="Filter"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* ===============================================
              CLICK PARTICULAR USER -> OPEN MODEL BOX
          =============================================== */}

          <DataTable
            columns={
              userColumns
            }
            data={
              filteredUsers
            }
            rowKey="id"
            onRowClick={(
              row
            ) => {
              setSelectedUser(
                row
              );
            }}
            bordered={
              false
            }
            stickyHeader={
              false
            }
            className="mt-3"
          />

          {/* YOUR SHARED PAGINATION */}

          <TablePagination
            page={
              page
            }
            pageSize={
              pageSize
            }
            totalItems={
              1240000
            }
            onPageChange={
              setPage
            }
            onPageSizeChange={(
              size
            ) => {
              setPageSize(
                size
              );

              setPage(
                1
              );
            }}
            pageSizeOptions={[
              10,
              25,
              50,
              100,
            ]}
          />
        </Card>
      </div>

      {/* =================================================
          USER INFORMATION MODEL BOX
      ================================================= */}

      <UserReportsModelbox
        isOpen={
          Boolean(
            selectedUser
          )
        }
        user={
          selectedUser
        }
        onClose={() => {
          setSelectedUser(
            null
          );
        }}
        onManageAccess={
          handleManageAccess
        }
        onSendMessage={
          handleSendMessage
        }
        onSuspend={
          handleSuspend
        }
        onViewTransactions={
          handleViewTransactions
        }
      />
    </>
  );
};

export default UserReports;