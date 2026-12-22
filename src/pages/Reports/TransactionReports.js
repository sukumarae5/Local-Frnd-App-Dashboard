import React, { useState } from "react";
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
    <button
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

const trendData = [
  { day: "1", value: 40 },
  { day: "2", value: 55 },
  { day: "3", value: 42 },
  { day: "4", value: 48 },
  { day: "5", value: 72 },
  { day: "6", value: 58 },
  { day: "7", value: 65 },
  { day: "8", value: 38 },
  { day: "9", value: 60 },
  { day: "10", value: 45 },
  { day: "11", value: 78 },
  { day: "12", value: 62 },
  { day: "13", value: 52 },
  { day: "14", value: 70 },
  { day: "15", value: 95 },
];

const gateways = [
  {
    label: "Razorpay",
    percent: 45.2,
    color: "#4F46E5",
  },

  {
    label: "PhonePe",
    percent: 30.8,
    color: "#6B7280",
  },

  {
    label: "Cashfree",
    percent: 15,
    color: "#B45309",
  },
];

const sources = [
  {
    rank: 1,
    name: "Coin Purchases",
    value: "₹18.2 Cr",
    percent: 100,
    barColor: "#4F46E5",
  },

  {
    rank: 2,
    name: "Voice Calls",
    value: "₹12.4 Cr",
    percent: 68,
    barColor: "#374151",
  },
];

const finRows = [
  {
    label: "NET REVENUE",
    value: "₹38.2 Cr",
    tone: "indigo",
  },

  {
    label: "RJ PAYOUTS",
    value: "₹12.4 Cr",
  },

  {
    label: "GST COLLECTED",
    value: "₹8.6 Cr",
  },

  {
    label: "COMMISSION",
    value: "₹5.8 Cr",
    tone: "amber",
  },

  {
    label: "AVG TRANS VALUE",
    value: "₹165.2",
  },
];

/* =========================================================
   TRANSACTION DATA

   Modal-specific details are added inside each row.
========================================================= */

const txnRows = [
  {
    id: 1,

    transId: "TXN-88241",

    user: "Rahul Sharma",

    rj: "Priyanka V.",

    type: "COIN PURCHASE",

    gateway: "Razorpay",

    method: "UPI (rzp.pay@icici)",

    amount: "₹1,500.00",

    fee: "₹25.00",

    gst: "₹270.00",

    net: "₹1,205.00",

    status: "Successful",

    date: "24 May 2024,",

    time: "14:22",

    paymentId:
      "pay_0KnS7L2j9zXp",

    orderId:
      "order_92384723",

    email:
      "rahul.s@gmail.com",

    settlement:
      "Initiated",

    baseAmount:
      "₹1,500.00",

    convenienceFee:
      "₹25.00",

    totalNet:
      "₹1,205.00",
  },

  {
    id: 2,

    transId: "TXN-88240",

    user: "Ananya Roy",

    rj: "Akash K.",

    type: "VOICE CALL",

    gateway: "PhonePe",

    method: "Wallet",

    amount: "₹450.00",

    fee: "₹8.00",

    gst: "₹81.00",

    net: "₹361.00",

    status: "Pending",

    date: "24 May 2024,",

    time: "14:15",

    paymentId:
      "pp_83KhP29382",

    orderId:
      "order_92384722",

    email:
      "ananya.roy@gmail.com",

    settlement:
      "Pending",

    baseAmount:
      "₹450.00",

    convenienceFee:
      "₹8.00",

    totalNet:
      "₹361.00",
  },

  {
    id: 3,

    transId: "TXN-88239",

    user: "Vikram S.",

    rj: "None",

    type: "WALLET TOPUP",

    gateway: "Razorpay",

    method: "CC (**4242)",

    amount: "₹2,000.00",

    fee: "₹40.00",

    gst: "₹360.00",

    net: "₹1,600.00",

    status: "Failed",

    date: "24 May 2024,",

    time: "13:58",

    paymentId:
      "pay_1Vs72Lp822",

    orderId:
      "order_92384721",

    email:
      "vikram.s@gmail.com",

    settlement:
      "Failed",

    baseAmount:
      "₹2,000.00",

    convenienceFee:
      "₹40.00",

    totalNet:
      "₹1,600.00",
  },
];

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

  const handleDownloadInvoice = (
    transaction
  ) => {
    console.log(
      "Download invoice:",
      transaction
    );

    /*
      Later API example:

      const response =
        await axios.get(
          `/api/transactions/${transaction.id}/invoice`,
          {
            responseType: "blob",
          }
        );
    */
  };

  const handleRefund = (
    transaction
  ) => {
    console.log(
      "Process refund:",
      transaction
    );

    /*
      Later API example:

      await axios.post(
        `/api/transactions/${transaction.id}/refund`
      );
    */
  };

  const handleReVerify = (
    transaction
  ) => {
    console.log(
      "Re-verify gateway:",
      transaction
    );

    /*
      Later API example:

      await axios.post(
        `/api/transactions/${transaction.id}/verify`
      );
    */
  };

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

            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              <SlidersHorizontal className="h-4 w-4" />

              Filters
            </button>

            <button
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
                +12%
              </span>
            </div>

            <p className="mt-3 text-sm text-gray-500">
              Total Transactions
            </p>

            <p className="text-lg font-semibold text-gray-900">
              3.4M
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
                +5.2%
              </span>
            </div>

            <p className="mt-3 text-sm text-gray-500">
              Successful
            </p>

            <p className="text-lg font-semibold text-gray-900">
              3.3M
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
              ₹56.4 Cr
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
                -2.1%
              </span>
            </div>

            <p className="mt-3 text-sm text-gray-500">
              Failed Transactions
            </p>

            <p className="text-lg font-semibold text-gray-900">
              12.4K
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
                  centerLabel="45%"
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
              <button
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