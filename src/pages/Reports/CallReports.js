import React, { useState } from "react";
import {
  SlidersHorizontal,
  Calendar,
  RotateCw,
  FileText,
  Sheet,
  Phone,
  Mic,
  Video,
  CheckCircle2,
  Timer,
  Banknote,
  Zap,
  Headphones,
  Shield,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  ComposedChart,
  ResponsiveContainer,
  Bar,
  Line,
  XAxis,
  Tooltip,
} from "recharts";

import DataTable from "../../components/table/DataTable";
import CallReportsModelbox from "./CallReportsModelbox";

/* =========================================================
   REUSABLE COMPONENTS
========================================================= */

function Card({ className = "", children }) {
  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white ${className}`}
    >
      {children}
    </div>
  );
}

function IconCircle({ icon, tone }) {
  const tones = {
    indigo: "bg-indigo-50 text-indigo-500",
    violet: "bg-violet-50 text-violet-500",
    amber: "bg-amber-50 text-amber-600",
    slate: "bg-gray-100 text-gray-600",
    red: "bg-red-100 text-red-500",
  };

  return (
    <div
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${tones[tone]}`}
    >
      {icon}
    </div>
  );
}

function DeltaPill({ children }) {
  return (
    <span className="flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600">
      <span aria-hidden>↗</span>
      {children}
    </span>
  );
}

function StatCard({
  icon,
  tone,
  delta,
  deltaNode,
  label,
  value,
  accent,
}) {
  return (
    <Card
      className={`px-4 py-4 ${
        accent
          ? "border-red-100 bg-red-50/60"
          : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <IconCircle
          icon={icon}
          tone={tone}
        />

        {deltaNode ||
          (delta && (
            <DeltaPill>
              {delta}
            </DeltaPill>
          ))}
      </div>

      <p className="mt-3 text-sm text-gray-500">
        {label}
      </p>

      <p className="text-lg font-semibold text-gray-900">
        {value}
      </p>
    </Card>
  );
}

function DonutRing({
  segments,
  size = 84,
  centerLabel,
}) {
  let cumulative = 0;

  const gradientParts =
    segments.map((segment) => {
      const start = cumulative;

      cumulative +=
        segment.percent;

      return `${segment.color} ${start}% ${cumulative}%`;
    });

  return (
    <div
      className="relative shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        background: `conic-gradient(${gradientParts.join(
          ", "
        )})`,
      }}
    >
      <div className="absolute inset-[18%] flex items-center justify-center rounded-full bg-white text-sm font-bold text-gray-800">
        {centerLabel}
      </div>
    </div>
  );
}

function TypeIcon({ type }) {
  if (type === "Video") {
    return (
      <span className="flex items-center gap-1.5 text-gray-700">
        <Video className="h-4 w-4 text-amber-500" />
        Video
      </span>
    );
  }

  return (
    <span className="flex items-center gap-1.5 text-gray-700">
      <Mic className="h-4 w-4 text-violet-500" />
      Voice
    </span>
  );
}

/* =========================================================
   CHART DATA
========================================================= */

const trendData = [
  {
    day: "1",
    volume: 40,
    volumeLine: 38,
    minutesLine: 30,
  },
  {
    day: "4",
    volume: 62,
    volumeLine: 48,
    minutesLine: 34,
  },
  {
    day: "7",
    volume: 52,
    volumeLine: 44,
    minutesLine: 38,
  },
  {
    day: "10",
    volume: 78,
    volumeLine: 52,
    minutesLine: 42,
  },
  {
    day: "13",
    volume: 70,
    volumeLine: 58,
    minutesLine: 48,
  },
  {
    day: "16",
    volume: 60,
    volumeLine: 55,
    minutesLine: 52,
  },
  {
    day: "19",
    volume: 92,
    volumeLine: 62,
    minutesLine: 58,
  },
  {
    day: "22",
    volume: 82,
    volumeLine: 70,
    minutesLine: 65,
  },
  {
    day: "25",
    volume: 96,
    volumeLine: 80,
    minutesLine: 74,
  },
  {
    day: "28",
    volume: 64,
    volumeLine: 90,
    minutesLine: 86,
  },
];

const categories = [
  {
    label: "Relationships",
    percent: 28,
    color: "#4F46E5",
  },
  {
    label: "Dating",
    percent: 22,
    color: "#8B5CF6",
  },
  {
    label: "Astrology",
    percent: 16,
    color: "#B45309",
  },
  {
    label: "Others",
    percent: 34,
    color: "#9CA3AF",
  },
];

/* =========================================================
   CALL DATA
========================================================= */

const callRows = [
  {
    id: 1,

    callId: "#C-88241",

    user: "Rahul Sharma",

    userPhoto:
      "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop&crop=faces",

    userRole: "User (Premium)",

    rj: "Priya Patel",

    rjPhoto:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=faces",

    rjRole: "RJ (Level 5)",

    type: "Video",

    category:
      "Relationships",

    duration: "24m 15s",

    revenue: "₹1,250",

    rating: "4.9",

    quality: "Ultra HD",

    latency: "18ms",

    packetLoss: "0.02%",

    network: "5G",

    timeline: [
      {
        id: 1,
        title:
          "Call Connected",
        time: "10:42 AM",
        description:
          "Connection established successfully",
      },
      {
        id: 2,
        title:
          "Session Started",
        time: "10:42 AM",
        description:
          "Ultra HD video session activated",
      },
      {
        id: 3,
        title:
          "Payment Captured",
        time: "11:06 AM",
        description:
          "₹1,250 successfully charged",
      },
      {
        id: 4,
        title:
          "Call Completed",
        time: "11:07 AM",
        description:
          "Session completed normally",
      },
    ],
  },

  {
    id: 2,

    callId: "#C-88240",

    user: "Anjali Singh",

    userPhoto:
      "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=100&h=100&fit=crop&crop=faces",

    userRole:
      "User (Standard)",

    rj: "Amit Kumar",

    rjPhoto:
      "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop&crop=faces",

    rjRole: "RJ (Level 4)",

    type: "Voice",

    category: "Career",

    duration: "12m 40s",

    revenue: "₹480",

    rating: "4.7",

    quality: "HD",

    latency: "24ms",

    packetLoss: "0.04%",

    network: "4G",

    timeline: [
      {
        id: 1,
        title:
          "Call Connected",
        time: "11:18 AM",
        description:
          "Voice connection established",
      },
      {
        id: 2,
        title:
          "Session Started",
        time: "11:18 AM",
        description:
          "HD audio stream activated",
      },
      {
        id: 3,
        title:
          "Payment Captured",
        time: "11:30 AM",
        description:
          "₹480 successfully charged",
      },
      {
        id: 4,
        title:
          "Call Completed",
        time: "11:31 AM",
        description:
          "Session completed normally",
      },
    ],
  },

  {
    id: 3,

    callId: "#C-88239",

    user: "Karan Mehta",

    userPhoto:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces",

    userRole:
      "User (Premium)",

    rj: "Neha Kapur",

    rjPhoto:
      "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=100&h=100&fit=crop&crop=faces",

    rjRole: "RJ (Level 5)",

    type: "Voice",

    category: "Astrology",

    duration: "9m 05s",

    revenue: "₹320",

    rating: "4.8",

    quality: "HD",

    latency: "21ms",

    packetLoss: "0.01%",

    network: "5G",

    timeline: [
      {
        id: 1,
        title:
          "Call Connected",
        time: "12:05 PM",
        description:
          "Connection established",
      },
      {
        id: 2,
        title:
          "Session Started",
        time: "12:05 PM",
        description:
          "Voice consultation started",
      },
      {
        id: 3,
        title:
          "Payment Captured",
        time: "12:14 PM",
        description:
          "₹320 successfully charged",
      },
      {
        id: 4,
        title:
          "Call Completed",
        time: "12:14 PM",
        description:
          "Session closed successfully",
      },
    ],
  },

  {
    id: 4,

    callId: "#C-88238",

    user: "Sneha Rao",

    userPhoto:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=faces",

    userRole:
      "User (Premium)",

    rj: "Vikram Singh",

    rjPhoto:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces",

    rjRole: "RJ (Level 5)",

    type: "Video",

    category: "Dating",

    duration: "31m 50s",

    revenue: "₹1,640",

    rating: "4.9",

    quality: "Ultra HD",

    latency: "17ms",

    packetLoss: "0.02%",

    network: "WiFi",

    timeline: [
      {
        id: 1,
        title:
          "Call Connected",
        time: "01:10 PM",
        description:
          "Video connection established",
      },
      {
        id: 2,
        title:
          "Session Started",
        time: "01:10 PM",
        description:
          "Ultra HD video activated",
      },
      {
        id: 3,
        title:
          "Payment Captured",
        time: "01:41 PM",
        description:
          "₹1,640 successfully charged",
      },
      {
        id: 4,
        title:
          "Call Completed",
        time: "01:42 PM",
        description:
          "Session completed normally",
      },
    ],
  },
];

/* =========================================================
   TABLE COLUMNS
========================================================= */

const callColumns = [
  {
    key: "callId",
    label: "Call ID",
    width: "80px",

    render: (row) => (
      <span className="font-medium text-indigo-600">
        {row.callId}
      </span>
    ),
  },

  {
    key: "user",
    label: "User",
    width: "1.1fr",

    render: (row) => (
      <div className="flex items-center gap-2">
        <img
          src={row.userPhoto}
          alt={row.user}
          className="h-7 w-7 shrink-0 rounded-full object-cover"
        />

        <span className="text-gray-700">
          {row.user}
        </span>
      </div>
    ),
  },

  {
    key: "rj",
    label: "RJ",
    width: "1fr",

    render: (row) => (
      <div className="flex items-center gap-2">
        <img
          src={row.rjPhoto}
          alt={row.rj}
          className="h-7 w-7 shrink-0 rounded-full object-cover"
        />

        <span className="text-gray-700">
          {row.rj}
        </span>
      </div>
    ),
  },

  {
    key: "type",
    label: "Type",
    width: "90px",

    render: (row) => (
      <TypeIcon
        type={row.type}
      />
    ),
  },

  {
    key: "category",
    label: "Category",
    width: "110px",

    render: (row) => (
      <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-600">
        {row.category}
      </span>
    ),
  },

  {
    key: "duration",
    label: "Duration",
    width: "90px",

    render: (row) => (
      <span className="text-gray-600">
        {row.duration}
      </span>
    ),
  },

  {
    key: "revenue",
    label: "Revenue",
    width: "80px",

    render: (row) => (
      <span className="font-semibold text-gray-900">
        {row.revenue}
      </span>
    ),
  },
];

/* =========================================================
   PAGE
========================================================= */

const CallReports = () => {
  const [
    selectedCall,
    setSelectedCall,
  ] = useState(null);

  const handleViewRecording = (
    call
  ) => {
    console.log(
      "View call recording:",
      call
    );

    /*
      Later API / route:

      navigate(
        `/calls/${call.id}/recording`
      );
    */
  };

  const handleBillingDetails = (
    call
  ) => {
    console.log(
      "Billing details:",
      call
    );

    /*
      Later API / modal:

      navigate(
        `/billing/calls/${call.id}`
      );
    */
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
              <SlidersHorizontal className="h-4 w-4" />

              Advanced Filters
            </button>

            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              <Calendar className="h-4 w-4" />

              Last 30 Days
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              <RotateCw className="h-4 w-4" />

              Refresh
            </button>

            <span className="h-6 w-px bg-gray-200" />

            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-100"
            >
              <FileText className="h-4 w-4" />

              PDF
            </button>

            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-100"
            >
              <Sheet className="h-4 w-4" />

              Excel
            </button>
          </div>
        </div>

        {/* =================================================
            STAT ROW 1
        ================================================= */}

        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={
              <Phone className="h-4 w-4" />
            }
            tone="indigo"
            delta="+12%"
            label="Total Calls"
            value="2,485,620"
          />

          <StatCard
            icon={
              <Mic className="h-4 w-4" />
            }
            tone="violet"
            delta="+8%"
            label="Voice Calls"
            value="1,645,300"
          />

          <StatCard
            icon={
              <Video className="h-4 w-4" />
            }
            tone="amber"
            delta="+15%"
            label="Video Calls"
            value="840,320"
          />

          <StatCard
            icon={
              <CheckCircle2 className="h-4 w-4" />
            }
            tone="slate"
            delta="+2.4%"
            label="Success Rate"
            value="93.1%"
          />
        </div>

        {/* =================================================
            STAT ROW 2
        ================================================= */}

        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={
              <Timer className="h-4 w-4" />
            }
            tone="indigo"
            delta="+5%"
            label="Avg Duration"
            value="18 min"
          />

          <StatCard
            icon={
              <Banknote className="h-4 w-4" />
            }
            tone="slate"
            delta="+14%"
            label="Call Revenue"
            value="₹8,42,50,000"
          />

          <StatCard
            icon={
              <Zap className="h-4 w-4" />
            }
            tone="red"
            accent
            deltaNode={
              <span className="text-right text-xs font-semibold leading-tight text-red-500">
                +20%
                <br />
                spike
              </span>
            }
            label="Peak Concurrent"
            value="8,450"
          />

          <StatCard
            icon={
              <Headphones className="h-4 w-4" />
            }
            tone="violet"
            deltaNode={
              <span className="text-xs font-semibold text-blue-500">
                HD 91%
              </span>
            }
            label="Quality Score"
            value="4.8/5"
          />
        </div>

        {/* =================================================
            TREND + RIGHT SIDE CARDS
        ================================================= */}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Trend graph */}

          <Card className="px-5 pb-4 pt-4 lg:col-span-2">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-800">
                  Daily Call Volume &amp; Minutes Trend
                </h3>

                <p className="text-xs text-gray-400">
                  Comparative performance over the last 30 days
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs font-medium text-gray-600">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-600" />
                  Volume
                </span>

                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-violet-500" />
                  Minutes
                </span>
              </div>
            </div>

            <div className="mt-4 h-64">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <ComposedChart
                  data={trendData}
                  barCategoryGap="30%"
                >
                  <XAxis
                    dataKey="day"
                    hide
                  />

                  <Tooltip
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 8,
                      border:
                        "1px solid #E5E7EB",
                    }}
                  />

                  <Bar
                    dataKey="volume"
                    radius={[
                      4,
                      4,
                      0,
                      0,
                    ]}
                    fill="#E4E2F7"
                  />

                  <Line
                    type="monotone"
                    dataKey="volumeLine"
                    stroke="#4F46E5"
                    strokeWidth={2}
                    dot={false}
                  />

                  <Line
                    type="monotone"
                    dataKey="minutesLine"
                    stroke="#8B5CF6"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Right Cards */}

          <div className="space-y-4">
            {/* Call Categories */}

            <Card className="px-5 py-4">
              <h3 className="mb-4 text-sm font-semibold text-gray-800">
                Call Categories
              </h3>

              <div className="flex items-center gap-5">
                <DonutRing
                  segments={
                    categories
                  }
                  centerLabel="100%"
                />

                <div className="space-y-2 text-sm">
                  {categories.map(
                    (
                      category
                    ) => (
                      <div
                        key={
                          category.label
                        }
                        className="flex items-center justify-between gap-4"
                      >
                        <span className="flex items-center gap-1.5 font-medium text-gray-700">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor:
                                category.color,
                            }}
                          />

                          {
                            category.label
                          }
                        </span>

                        <span className="font-semibold text-gray-500">
                          {
                            category.percent
                          }
                          %
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            </Card>

            {/* Quality Health */}

            <Card className="bg-gradient-to-br from-indigo-600 to-violet-600 px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />

                <h3 className="text-sm font-semibold">
                  Quality Health
                </h3>
              </div>

              <div className="mt-3 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-indigo-100">
                    Connection Time
                  </span>

                  <span className="font-semibold">
                    2.4s
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-indigo-100">
                    Drop Rate
                  </span>

                  <span className="font-semibold">
                    1.6%
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-indigo-100">
                    Network Success
                  </span>

                  <span className="font-semibold">
                    98.2%
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* =================================================
            LIVE CALL LOG
        ================================================= */}

        <Card className="mt-5 px-5 py-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-rose-600">
              Live Call Log
            </h3>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-indigo-500">
                Showing 1-10 of 2,485k
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="flex h-6 w-6 items-center justify-center rounded-md text-gray-400 transition hover:bg-gray-100"
                  aria-label="Previous"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  className="flex h-6 w-6 items-center justify-center rounded-md text-gray-400 transition hover:bg-gray-100"
                  aria-label="Next"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* ===============================================
              CLICK PARTICULAR ROW -> OPEN MODEL BOX
          =============================================== */}

          <DataTable
            columns={
              callColumns
            }
            data={
              callRows
            }
            rowKey="id"
            onRowClick={(
              row
            ) => {
              setSelectedCall(
                row
              );
            }}
            bordered={false}
            stickyHeader={false}
            className="mt-2"
          />
        </Card>
      </div>

      {/* =================================================
          CALL DETAILS MODEL BOX
      ================================================= */}

      <CallReportsModelbox
        isOpen={
          Boolean(
            selectedCall
          )
        }
        call={
          selectedCall
        }
        onClose={() => {
          setSelectedCall(
            null
          );
        }}
        onViewRecording={
          handleViewRecording
        }
        onBillingDetails={
          handleBillingDetails
        }
      />
    </>
  );
};

export default CallReports;