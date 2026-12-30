import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getCalls } from "../../api/CallsApi";
import {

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

/* =========================================================
   CALL DATA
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

const COLORS = ["#4F46E5", "#8B5CF6", "#B45309", "#9CA3AF"];
const clock = (v = 0) => `${Math.floor(v / 60)}m ${Math.round(v % 60)}s`;

const toRow = (c) => ({
  id: c.sessionPublicId,
  callId: `#${c.sessionPublicId.slice(0, 8)}`,
  user: c.user.name || "-",
  userRole: c.user.displayCode,
  rj: c.rj.name || "-",
  rjRole: c.rj.displayCode,
  type: c.callType === "video" ? "Video" : "Voice",
  category: c.callMode,
  duration: clock(c.durationSecs),
  revenue: `${c.coinsSpent} coins`,
  rating: "—", quality: c.quality || "—", latency: "—", packetLoss: "—", network: "—",
  timeline: [
    { id: 1, title: "Started", time: new Date(c.startedAt).toLocaleString("en-IN"), description: `Status: ${c.status}` },
    ...(c.endedAt ? [{ id: 2, title: "Ended", time: new Date(c.endedAt).toLocaleString("en-IN"), description: c.endReason || "—" }] : []),
  ],
});

const CallReports = () => {
  const [selectedCall, setSelectedCall] = useState(null);
  const [all, setAll] = useState([]);
  const [page, setPage] = useState(1);

  // random, direct and local calls of the last 30 days
  const load = useCallback(async () => {
    try {
      const dateFrom = new Date(Date.now() - 29 * 86400000).toISOString();
      const list = [];
      for (let next = 1; ; next += 1) {
        const data = await getCalls({ dateFrom, page: next, limit: 100 });
        list.push(...data.calls);
        if (next >= data.pagination.totalPages) break;
      }
      setAll(list);
    } catch (e) {
      toast.error(e.response?.data?.message || e.message);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const share = (n) => (all.length ? Math.round((n / all.length) * 100) : 0);
  const voice = all.filter((c) => c.callType === "audio").length;
  const completed = all.filter((c) => c.status === "completed");
  const coins = all.reduce((t, c) => t + Number(c.coinsSpent || 0), 0);
  const average = completed.length ? completed.reduce((t, c) => t + (c.durationSecs || 0), 0) / completed.length : 0;
  const categories = ["random", "direct", "local"].map((mode, i) => ({
    label: mode, color: COLORS[i], percent: share(all.filter((c) => c.callMode === mode).length),
  }));
  const trendData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(Date.now() - (29 - i) * 86400000);
    const own = all.filter((c) => new Date(c.startedAt).toDateString() === date.toDateString());
    const minutes = Math.round(own.reduce((t, c) => t + (c.durationSecs || 0), 0) / 60);
    return { day: String(date.getDate()), volume: own.length, volumeLine: own.length, minutesLine: minutes };
  });
  const pages = Math.max(1, Math.ceil(all.length / 10));
  const callRows = all.slice((page - 1) * 10, page * 10).map(toRow);

  const exportCsv = () => {
    const keys = ["callId", "user", "rj", "type", "category", "duration", "revenue"];
    const cell = (v) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const csv = [keys, ...all.map(toRow).map((r) => keys.map((k) => r[k]))].map((r) => r.map(cell).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = "call-report.csv";
    link.click();
    URL.revokeObjectURL(link.href);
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
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={load}
              type="button"
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              <RotateCw className="h-4 w-4" />

              Refresh
            </button>

            <span className="h-6 w-px bg-gray-200" />

            <button onClick={() => window.print()}
              type="button"
              className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-100"
            >
              <FileText className="h-4 w-4" />

              PDF
            </button>

            <button onClick={exportCsv}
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
            label="Total Calls"
            value={all.length}
          />

          <StatCard
            icon={
              <Mic className="h-4 w-4" />
            }
            tone="violet"
            label="Voice Calls"
            value={voice}
          />

          <StatCard
            icon={
              <Video className="h-4 w-4" />
            }
            tone="amber"
            label="Video Calls"
            value={all.length - voice}
          />

          <StatCard
            icon={
              <CheckCircle2 className="h-4 w-4" />
            }
            tone="slate"
            label="Success Rate"
            value={`${share(completed.length)}%`}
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
            label="Avg Duration"
            value={clock(average)}
          />

          <StatCard
            icon={
              <Banknote className="h-4 w-4" />
            }
            tone="slate"
            label="Coins Spent"
            value={coins.toLocaleString("en-IN")}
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
            value={"—"}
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
            value={"—"}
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
                  centerLabel={all.length ? "100%" : "0%"}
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
                    —
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-indigo-100">
                    Drop Rate
                  </span>

                  <span className="font-semibold">
                    —
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-indigo-100">
                    Network Success
                  </span>

                  <span className="font-semibold">
                    —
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
                Showing {callRows.length} of {all.length}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="flex h-6 w-6 items-center justify-center rounded-md text-gray-400 transition hover:bg-gray-100"
                   aria-label="Previous" onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  className="flex h-6 w-6 items-center justify-center rounded-md text-gray-400 transition hover:bg-gray-100"
                   aria-label="Next" onClick={() => setPage((p) => Math.min(pages, p + 1))}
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
      />
    </>
  );
};

export default CallReports;