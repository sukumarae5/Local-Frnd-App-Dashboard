import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getAllPages } from "../../api/ReportApi";
import {
  Calendar,
  SlidersHorizontal,
  Download,
  FileText,
  CheckCircle2,
  IndianRupee,
  AlertCircle,
  ChevronDown,
  CreditCard,
  Smartphone,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  Cell,
} from "recharts";

import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import TransactionReportsModelbox from "./TransactionReportsModelbox";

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
    green: "bg-emerald-50 text-emerald-500",
    red: "bg-red-50 text-red-500",
    white: "bg-white/15 text-white",
  };

  return (
    <div
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}
    >
      {icon}
    </div>
  );
}

function DonutRing({
  segments,
  size = 100,
  centerLabel,
}) {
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
}

function SourceRow({
  rank,
  name,
  value,
  percent,
  barColor,
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-gray-100 text-xs font-bold text-gray-600">
        {rank}
      </span>

      <div className="flex-1">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-gray-800">
            {name}
          </p>

          <p className="text-sm font-semibold text-gray-800">
            {value}
          </p>
        </div>

        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full"
            style={{
              width: `${percent}%`,
              backgroundColor: barColor,
            }}
          />
        </div>
      </div>
    </div>
  );
}

function FilterField({ label, children }) {
  return (
    <div>
      <p className="mb-1.5 text-xs text-gray-400">
        {label}
      </p>

      {children}
    </div>
  );
}

function SelectBox({ value }) {
  return (
    <button data-unwired
      type="button"
      className="flex w-full items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600"
    >
      {value}

      <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
    </button>
  );
}

function TypeTag({ label }) {
  const lines = label.split(" ");

  return (
    <span className="inline-block rounded-md bg-gray-100 px-2 py-1 text-center text-[10px] font-bold leading-tight text-gray-600">
      {lines.map((line, index) => (
        <React.Fragment key={index}>
          {line}

          {index < lines.length - 1 && <br />}
        </React.Fragment>
      ))}
    </span>
  );
}

function GatewayIcon({ gateway }) {
  const config = {
    Razorpay: {
      icon: <CreditCard className="h-4 w-4" />,
      tone: "bg-indigo-50 text-indigo-500",
    },

    PhonePe: {
      icon: <Smartphone className="h-4 w-4" />,
      tone: "bg-gray-100 text-gray-500",
    },
  };

  const item =
    config[gateway] || config.Razorpay;

  return (
    <span
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${item.tone}`}
    >
      {item.icon}
    </span>
  );
}

function StatusPill({ status }) {
  const tones = {
    Successful:
      "bg-emerald-50 text-emerald-600",

    Pending:
      "bg-amber-50 text-amber-600",

    Failed:
      "bg-red-50 text-red-500",
  };

  return (
    <span
      className={`rounded-md px-2 py-1 text-xs font-semibold ${tones[status]}`}
    >
      {status}
    </span>
  );
}

/* =========================================================
   CHART DATA
========================================================= */





/* =========================================================
   TRANSACTION DATA

   Modal-specific details are added inside each row.
========================================================= */


/* =========================================================
   TABLE COLUMNS
========================================================= */

const txnColumns = [
  {
    key: "transId",

    label: "Trans ID",

    width: "90px",

    render: (row) => (
      <span className="font-medium text-indigo-600">
        {row.transId}
      </span>
    ),
  },

  {
    key: "userRj",

    label: "User / RJ",

    width: "1.1fr",

    render: (row) => (
      <div>
        <p className="text-sm font-medium text-gray-800">
          {row.user}
        </p>

        <p className="text-xs text-gray-400">
          RJ: {row.rj}
        </p>
      </div>
    ),
  },

  {
    key: "type",

    label: "Type",

    width: "110px",

    render: (row) => (
      <TypeTag label={row.type} />
    ),
  },

  {
    key: "gateway",

    label: "Gateway / Method",

    width: "1.2fr",

    render: (row) => (
      <div className="flex items-center gap-2.5">
        <GatewayIcon
          gateway={
            row.gateway
          }
        />

        <div>
          <p className="text-sm font-medium text-gray-800">
            {row.gateway}
          </p>

          <p className="text-xs text-gray-400">
            {row.method}
          </p>
        </div>
      </div>
    ),
  },

  {
    key: "amount",

    label: "Amount",

    width: "90px",

    render: (row) => (
      <span className="text-gray-700">
        {row.amount}
      </span>
    ),
  },

  {
    key: "fee",

    label: "Fee / GST",

    width: "110px",

    render: (row) => (
      <span className="text-xs text-gray-400">
        {row.fee} / {row.gst}
      </span>
    ),
  },

  {
    key: "net",

    label: "Net",

    width: "90px",

    render: (row) => (
      <span className="font-semibold text-gray-900">
        {row.net}
      </span>
    ),
  },

  {
    key: "status",

    label: "Status",

    width: "100px",

    render: (row) => (
      <StatusPill
        status={
          row.status
        }
      />
    ),
  },

  {
    key: "date",

    label: "Date",

    width: "110px",

    align: "right",

    render: (row) => (
      <div className="text-xs text-gray-500">
        <p>
          {row.date}
        </p>

        <p>
          {row.time}
        </p>
      </div>
    ),
  },
];

/* =========================================================
   PAGE
========================================================= */

const TransactionReports = () => {
  const [ledger, setLedger] = useState([]);

  useEffect(() => {
    getAllPages("wallet/transactions", "transactions")
      .then(setLedger)
      .catch((e) => toast.error(e.response?.data?.message || e.message));
  }, []);

  const colors = ["#4F46E5", "#8B5CF6", "#F59E0B", "#10B981", "#94A3B8"];
  const rupees = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;
  const label = (v) => String(v || "-").replace(/_/g, " ");
  const done = ledger.filter((t) => t.status === "success");
  const total = (list) => list.reduce((sum, t) => sum + Math.abs(Number(t.amount || 0)), 0);
  const split = (key) => [...new Set(done.map((t) => t[key]).filter(Boolean))]
    .map((name) => ({ name, amount: total(done.filter((t) => t[key] === name)) }))
    .sort((a, b) => b.amount - a.amount)
    .map((x, i) => ({ ...x, percent: Math.round((x.amount / (total(done.filter((t) => t[key])) || 1)) * 100), color: colors[i % colors.length] }));
  const gateways = split("paymentMethod").map((x) => ({ label: label(x.name), percent: x.percent, color: x.color }));
  const sources = split("type").slice(0, 5).map((x, i) => ({ rank: i + 1, name: label(x.name), value: rupees(x.amount), percent: x.percent, barColor: x.color }));
  const finRows = [...new Set(done.map((t) => t.type))].map((type) => ({ label: label(type).toUpperCase(), value: rupees(total(done.filter((t) => t.type === type))), tone: "indigo" }));
  const trendData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(Date.now() - (29 - i) * 86400000);
    return { day: String(date.getDate()), value: ledger.filter((t) => new Date(t.createdAt).toDateString() === date.toDateString()).length };
  });
  const txnRows = ledger.map((t) => ({
    id: t.id, transId: t.publicId, user: t.user?.fullName || "-", rj: "—", type: label(t.type).toUpperCase(),
    gateway: "—", method: label(t.paymentMethod), amount: rupees(t.amount), fee: "—", gst: "—", net: rupees(t.amount),
    status: String(t.status).toUpperCase(), date: new Date(t.createdAt).toLocaleDateString("en-IN"),
    time: new Date(t.createdAt).toLocaleTimeString("en-IN"), coins: t.coins, referenceId: t.referenceId || "-",
    description: t.description || "-",
  }));

  const [
    trendTab,
    setTrendTab,
  ] = useState("volume");

  const [
    page,
    setPage,
  ] = useState(1);

  /* Selected transaction for right modal */
  const [
    selectedTransaction,
    setSelectedTransaction,
  ] = useState(null);

  /* =======================================================
     MODAL ACTIONS
  ======================================================= */

  // the receipt is the ledger record itself; refunds and re-checks live on the Payments pages
  const handleDownloadInvoice = (transaction) => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(transaction, null, 2)], { type: "application/json" }));
    link.download = `${transaction.transId}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  };
  const handleRefund = () => toast("Refunds are not handled from this report");
  const handleReVerify = () => toast("Re-verification is not available");

  return (
    <>
      <div className="min-h-screen bg-[#F7F7FB] px-6 py-5 font-sans text-gray-900">
        {/* =================================================
            TOP HEADER
        ================================================= */}

        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Transaction Reports
            </h1>

            <p className="mt-1 max-w-lg text-sm text-gray-500">
              Monitor all platform financial transactions including
              payments, wallet activity, coin purchases, and RJ payouts.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2">
              <Calendar className="h-4 w-4 text-gray-400" />

              <div className="text-xs leading-tight text-gray-600">
                <p>
                  Last
                </p>

                <p className="font-semibold text-gray-800">
                  30 Days
                </p>
              </div>
            </div>

            <button data-unwired
              type="button"
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              <SlidersHorizontal className="h-4 w-4" />

              Filters
            </button>

            <button data-unwired
              type="button"
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              <Download className="h-4 w-4" />

              Export
            </button>
          </div>
        </div>

        {/* =================================================
            STAT CARDS
        ================================================= */}

        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="px-4 py-4">
            <div className="flex items-start justify-between">
              <IconCircle
                icon={
                  <FileText className="h-4 w-4" />
                }
                tone="indigo"
              />

              <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-500">
                —
              </span>
            </div>

            <p className="mt-3 text-sm text-gray-500">
              Total Transactions
            </p>

            <p className="text-lg font-semibold text-gray-900">
              —
            </p>

            <p className="mt-1 text-xs font-medium text-emerald-600">
              ↗ 2.4% vs last period
            </p>
          </Card>

          <Card className="px-4 py-4">
            <div className="flex items-start justify-between">
              <IconCircle
                icon={
                  <CheckCircle2 className="h-4 w-4" />
                }
                tone="green"
              />

              <span className="text-xs font-semibold text-emerald-600">
                —
              </span>
            </div>

            <p className="mt-3 text-sm text-gray-500">
              Successful
            </p>

            <p className="text-lg font-semibold text-gray-900">
              —
            </p>

            <div className="mt-2 h-1 w-2/3 rounded-full bg-emerald-500" />
          </Card>

          <Card className="bg-indigo-600 px-4 py-4 text-white">
            <IconCircle
              icon={
                <IndianRupee className="h-4 w-4" />
              }
              tone="white"
            />

            <p className="mt-3 text-sm text-indigo-100">
              Total Value
            </p>

            <p className="text-lg font-semibold">
              —
            </p>

            <p className="mt-1 text-xs text-indigo-200">
              Gross transaction volume
            </p>
          </Card>

          <Card className="px-4 py-4">
            <div className="flex items-start justify-between">
              <IconCircle
                icon={
                  <AlertCircle className="h-4 w-4" />
                }
                tone="red"
              />

              <span className="rounded-md bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-500">
                —
              </span>
            </div>

            <p className="mt-3 text-sm text-gray-500">
              Failed Transactions
            </p>

            <p className="text-lg font-semibold text-gray-900">
              —
            </p>

            <p className="mt-1 text-xs font-medium">
              <span className="font-bold text-red-500">
                CRITICAL
              </span>{" "}

              <span className="text-gray-400">
                Action required
              </span>
            </p>
          </Card>
        </div>

        {/* =================================================
            FINANCIAL BREAKDOWN
        ================================================= */}

        <Card className="mb-5 flex overflow-hidden divide-x divide-gray-100">
          {finRows.map((row) => (
            <div
              key={
                row.label
              }
              className="flex-1 px-4 py-3"
            >
              <p className="text-[10px] font-semibold tracking-wide text-gray-400">
                {row.label}
              </p>

              <p
                className={`mt-0.5 text-sm font-bold ${
                  row.tone ===
                  "indigo"
                    ? "text-indigo-600"
                    : row.tone ===
                        "amber"
                      ? "text-amber-600"
                      : "text-gray-800"
                }`}
              >
                {row.value}
              </p>
            </div>
          ))}
        </Card>

        {/* =================================================
            TREND / GATEWAY / SOURCES
        ================================================= */}

        <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Card className="px-5 pb-4 pt-4 lg:col-span-2">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-800">
                  Daily Transaction Trends
                </h3>

                <p className="text-xs text-gray-400">
                  Volume vs Value overview
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
                <button
                  type="button"
                  onClick={() =>
                    setTrendTab(
                      "volume"
                    )
                  }
                  className={`rounded-md px-3 py-1 text-xs font-medium ${
                    trendTab ===
                    "volume"
                      ? "bg-indigo-100 text-indigo-600"
                      : "text-gray-500"
                  }`}
                >
                  Volume
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setTrendTab(
                      "value"
                    )
                  }
                  className={`rounded-md px-3 py-1 text-xs font-medium ${
                    trendTab ===
                    "value"
                      ? "bg-indigo-100 text-indigo-600"
                      : "text-gray-500"
                  }`}
                >
                  Value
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
                    trendData
                  }
                  barCategoryGap="25%"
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

                  <Bar
                    dataKey="value"
                    radius={[
                      3,
                      3,
                      0,
                      0,
                    ]}
                  >
                    {trendData.map(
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
                            trendData.length -
                              1
                              ? "#4F46E5"
                              : "#DAD8F5"
                          }
                        />
                      )
                    )}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="px-5 py-4">
              <h3 className="mb-4 text-sm font-semibold text-gray-800">
                Gateway Mix
              </h3>

              <div className="flex justify-center">
                <DonutRing
                  segments={gateways.map(
                    (
                      gateway
                    ) => ({
                      percent:
                        gateway.percent,

                      color:
                        gateway.color,
                    })
                  )}
                  centerLabel="—"
                />
              </div>

              <div className="mt-4 space-y-2">
                {gateways.map(
                  (
                    gateway
                  ) => (
                    <div
                      key={
                        gateway.label
                      }
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="flex items-center gap-1.5 text-gray-600">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor:
                              gateway.color,
                          }}
                        />

                        {
                          gateway.label
                        }
                      </span>

                      <span className="font-medium text-gray-700">
                        {
                          gateway.percent
                        }
                        %
                      </span>
                    </div>
                  )
                )}
              </div>
            </Card>

            <Card className="px-5 py-4">
              <h3 className="mb-3 text-sm font-semibold text-gray-800">
                Top Sources
              </h3>

              <div className="space-y-3">
                {sources.map(
                  (
                    source
                  ) => (
                    <SourceRow
                      key={
                        source.rank
                      }
                      {...source}
                    />
                  )
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* =================================================
            SEARCH & FILTER
        ================================================= */}

        <Card className="mb-5 px-5 py-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <FilterField label="Search ID">
              <input
                type="text"
                placeholder="TXN-XXXXXX"
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-500 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </FilterField>

            <FilterField label="Type">
              <SelectBox value="All Types" />
            </FilterField>

            <FilterField label="Method">
              <SelectBox value="All Methods" />
            </FilterField>

            <FilterField label="Status">
              <SelectBox value="All Status" />
            </FilterField>

            <FilterField label="Amount Range">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder="Min"
                  className="w-full rounded-lg border border-gray-200 px-2 py-2 text-sm text-gray-400 outline-none"
                />

                <input
                  type="text"
                  placeholder="Max"
                  className="w-full rounded-lg border border-gray-200 px-2 py-2 text-sm text-gray-400 outline-none"
                />
              </div>
            </FilterField>

            <div className="flex items-end">
              <button data-unwired
                type="button"
                className="w-full rounded-lg bg-slate-800 py-2 text-sm font-medium text-white transition hover:bg-slate-900"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </Card>

        {/* =================================================
            TRANSACTIONS TABLE
        ================================================= */}

        <Card className="px-5 py-4">
          {/* Clicking a particular transaction opens modal */}

          <DataTable
            columns={
              txnColumns
            }
            data={
              txnRows
            }
            rowKey="id"
            onRowClick={(
              row
            ) => {
              setSelectedTransaction(
                row
              );
            }}
            bordered={
              false
            }
            stickyHeader={
              false
            }
          />

          {/* Existing shared pagination */}

          <TablePagination
            compact
            showPageNumbers
            page={
              page
            }
            pageSize={
              25
            }
            totalItems={
              3421044
            }
            itemLabel="transactions"
            onPageChange={
              setPage
            }
            formatPage={(
              currentPage,
              totalPages
            ) =>
              currentPage ===
                totalPages &&
              currentPage >
                999
                ? `${Math.round(
                    currentPage /
                      1000
                  )}k`
                : currentPage
            }
            className="mt-2 !px-0"
          />
        </Card>
      </div>

      {/* =================================================
          TRANSACTION DETAILS MODELBOX
      ================================================= */}

      <TransactionReportsModelbox
        isOpen={
          Boolean(
            selectedTransaction
          )
        }
        transaction={
          selectedTransaction
        }
        onClose={() => {
          setSelectedTransaction(
            null
          );
        }}
        onDownloadInvoice={
          handleDownloadInvoice
        }
        onRefund={
          handleRefund
        }
        onReVerify={
          handleReVerify
        }
      />
    </>
  );
};

export default TransactionReports;