import React, { useState } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";

import {
  Plus,
  Link2,
  ArrowLeftRight,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Hourglass,
  Undo2,
  Zap,
  Clock,
  Heart,
  SlidersHorizontal,
  Landmark,
  Smartphone,
  IndianRupee,
  FlaskConical,
  Circle,
  Download,
  RefreshCw,
  Wallet,
} from "lucide-react";

import DataTable from "../../components/table/DataTable";
import GatewayDetailsModal from "./GatewayDetailsModal";

// ======================================================
// Dashboard summary data
// ======================================================

const statsRow1 = [
  {
    label: "Active Gateways",
    value: "08",
    note: "Live across 4 regions",
    noteTone: "text-slate-400",
    icon: Link2,
    iconBg: "bg-slate-100",
    iconColor: "text-slate-500",
  },
  {
    label: "Total Transactions",
    value: "12.4k",
    note: "↗ +12%",
    noteTone: "text-emerald-500",
    icon: ArrowLeftRight,
    iconBg: "bg-slate-100",
    iconColor: "text-slate-500",
  },
  {
    label: "Revenue Today",
    value: "$42.8k",
    note: "Peak: 11:00 AM",
    noteTone: "text-slate-400",
    icon: CreditCard,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
  },
  {
    label: "Success Rate",
    value: "98.9%",
    note: null,
    valueTone: "text-emerald-500",
    icon: CheckCircle2,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-500",
    highlight: true,
  },
  {
    label: "Failed",
    value: "1.1%",
    note: "Requires Attention",
    noteTone: "text-red-500",
    icon: AlertCircle,
    iconBg: "bg-red-50",
    iconColor: "text-red-500",
  },
];

const statsRow2 = [
  {
    label: "Pending",
    value: "43",
    note: "Avg: 2.5 mins",
    noteTone: "text-slate-400",
    icon: Hourglass,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-500",
  },
  {
    label: "Refund Requests",
    value: "12",
    note: "4 pending approval",
    noteTone: "text-slate-400",
    icon: Undo2,
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-500",
  },
  {
    label: "Gateway Uptime",
    value: "99.9%",
    note: "Last 30 days",
    noteTone: "text-slate-400",
    icon: Zap,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
  },
  {
    label: "Avg Response",
    value: "240ms",
    note: "Standard Latency",
    noteTone: "text-slate-400",
    icon: Clock,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
  },
  {
    label: "API Health Score",
    value: "94/100",
    note: "Optimal Performance",
    noteTone: "text-slate-400",
    icon: Heart,
    iconBg: "bg-purple-50",
    iconColor: "text-purple-500",
  },
];

// ======================================================
// Gateway profile cards
// ======================================================

const gatewayProfiles = [
  {
    name: "Razorpay",
    subtitle: "Primary Collector",
    icon: Landmark,
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-600",
    badge: "LIVE",
    badgeTone: "bg-emerald-100 text-emerald-600",
    success: "99.2%",
    status: "Healthy",
    statusTone: "text-emerald-500",
    primary: true,
  },
  {
    name: "PhonePe",
    subtitle: "UPI Focused",
    icon: Smartphone,
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    badge: "LIVE",
    badgeTone: "bg-emerald-100 text-emerald-600",
    success: "98.5%",
    status: "Healthy",
    statusTone: "text-emerald-500",
  },
  {
    name: "Cashfree",
    subtitle: "B2B Payouts",
    icon: IndianRupee,
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-600",
    badge: "LIVE",
    badgeTone: "bg-emerald-100 text-emerald-600",
    success: "97.8%",
    status: "Healthy",
    statusTone: "text-emerald-500",
  },
  {
    name: "PayU",
    subtitle: "Testing Protocol",
    icon: FlaskConical,
    iconBg: "bg-orange-100",
    iconColor: "text-orange-500",
    badge: "SANDBOX",
    badgeTone: "bg-blue-100 text-blue-600",
    success: "--",
    status: "Idle",
    statusTone: "text-slate-400",
    sandbox: true,
  },
  {
    name: "Stripe",
    subtitle: "International Cards",
    icon: Wallet,
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    badge: "LIVE",
    badgeTone: "bg-emerald-100 text-emerald-600",
    success: "99.8%",
    status: "Healthy",
    statusTone: "text-emerald-500",
  },
];

// ======================================================
// Chart data
// ======================================================

const transactionPerformance = [
  { day: "Mon", revenue: 55, volume: 30 },
  { day: "Tue", revenue: 70, volume: 42 },
  { day: "Wed", revenue: 48, volume: 28 },
  { day: "Thu", revenue: 88, volume: 60 },
  { day: "Fri", revenue: 65, volume: 45 },
  { day: "Sat", revenue: 100, volume: 70 },
  { day: "Sun", revenue: 72, volume: 50 },
];

const methodDistribution = [
  {
    name: "UPI Payments",
    value: 72,
    color: "#6366F1",
  },
  {
    name: "Credit/Debit Cards",
    value: 18,
    color: "#7C3AED",
  },
  {
    name: "Wallets / Netbanking",
    value: 10,
    color: "#E0E7FF",
  },
];

// ======================================================
// Gateway ledger data
// ======================================================

const initialLedger = [
  {
    id: "razorpay",
    name: "Razorpay",
    icon: Landmark,
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-600",
    merchantId: "MID-99283-RZ",
    methods: [CreditCard, Landmark, Wallet],
    env: "Live",
    revenue: "$24,902.00",
    apiStatus: "Healthy",

    latency: "180ms",
    errors24h: "02",
    apiVersion: "v2.1.0-STABLE",
    apiKey: "rzp_live_4x8k29283",
    webhookStatus: "Connected",

    emiPayments: true,
    autoRefund: true,
    smartRetry: false,
  },
  {
    id: "phonepe",
    name: "PhonePe",
    icon: Smartphone,
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    merchantId: "MID-44122-PH",
    methods: [CreditCard, Landmark],
    env: "Live",
    revenue: "$12,450.00",
    apiStatus: "Healthy",

    latency: "205ms",
    errors24h: "01",
    apiVersion: "v2.0.4-STABLE",
    apiKey: "phonepe_live_5h29sd82",
    webhookStatus: "Connected",

    emiPayments: true,
    autoRefund: false,
    smartRetry: true,
  },
  {
    id: "payu",
    name: "PayU",
    icon: FlaskConical,
    iconBg: "bg-orange-100",
    iconColor: "text-orange-500",
    merchantId: "MID-DEV-PAYU",
    methods: [CreditCard, Landmark],
    env: "Sandbox",
    revenue: "$0.00",
    apiStatus: "Inactive",

    latency: "--",
    errors24h: "00",
    apiVersion: "v1.8.2-SANDBOX",
    apiKey: "payu_test_7823msk2",
    webhookStatus: "Disconnected",

    emiPayments: false,
    autoRefund: false,
    smartRetry: false,
  },
];

// ======================================================
// Style mappings
// ======================================================

const envTone = {
  Live: "bg-emerald-50 text-emerald-600",
  Sandbox: "bg-blue-50 text-blue-600",
};

const apiStatusTone = {
  Healthy: "text-emerald-500",
  Inactive: "text-slate-400",
};

// ======================================================
// Stat card
// ======================================================

const StatCard = ({
  label,
  value,
  valueTone,
  note,
  noteTone,
  icon: Icon,
  iconBg,
  iconColor,
  highlight,
}) => {
  return (
    <div
      className={`rounded-xl border bg-white p-4 shadow-sm ${
        highlight
          ? "border-emerald-300 ring-1 ring-emerald-200"
          : "border-slate-100"
      }`}
    >
      <div className="mb-2 flex items-start justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </p>

        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full ${iconBg}`}
        >
          <Icon size={14} className={iconColor} />
        </span>
      </div>

      <p className={`text-xl font-semibold ${valueTone || "text-slate-800"}`}>
        {value}
      </p>

      {note && (
        <p className={`mt-1 text-xs font-medium ${noteTone}`}>{note}</p>
      )}
    </div>
  );
};

// ======================================================
// Table columns
// ======================================================

const columns = [
  {
    key: "name",
    label: "Gateway",
    width: "1.2fr",
    render: (row) => {
      const Icon = row.icon;

      return (
        <div className="flex items-center gap-2">
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${row.iconBg}`}
          >
            <Icon size={15} className={row.iconColor} />
          </span>

          <p className="font-medium text-slate-800">{row.name}</p>
        </div>
      );
    },
  },
  {
    key: "merchantId",
    label: "Merchant ID",
    width: "130px",
    render: (row) => (
      <span className="font-mono text-xs text-slate-500">
        {row.merchantId}
      </span>
    ),
  },
  {
    key: "methods",
    label: "Supported Methods",
    width: "150px",
    render: (row) => (
      <div className="flex items-center gap-1.5">
        {row.methods.map((MethodIcon, index) => (
          <MethodIcon
            key={`${row.id}-method-${index}`}
            size={14}
            className="text-slate-400"
          />
        ))}
      </div>
    ),
  },
  {
    key: "env",
    label: "Environment",
    width: "110px",
    render: (row) => (
      <span
        className={`rounded-full px-2 py-1 text-[11px] font-semibold ${
          envTone[row.env] || "bg-slate-100 text-slate-500"
        }`}
      >
        {row.env}
      </span>
    ),
  },
  {
    key: "revenue",
    label: "Total Revenue",
    width: "120px",
    render: (row) => (
      <span className="font-medium text-slate-700">{row.revenue}</span>
    ),
  },
  {
    key: "apiStatus",
    label: "API Status",
    width: "110px",
    render: (row) => (
      <span
        className={`flex items-center gap-1.5 text-xs font-medium ${
          apiStatusTone[row.apiStatus] || "text-slate-400"
        }`}
      >
        <Circle size={7} className="fill-current" />
        {row.apiStatus}
      </span>
    ),
  },
];

// ======================================================
// Payment Gateway page
// ======================================================

const PaymentGateway = () => {
  const [gatewayLedger, setGatewayLedger] = useState(initialLedger);
  const [selectedGateway, setSelectedGateway] = useState(null);
  const [isGatewayModalOpen, setIsGatewayModalOpen] = useState(false);

  const openGatewayModal = (gateway) => {
    setSelectedGateway(gateway);
    setIsGatewayModalOpen(true);
  };

  const closeGatewayModal = () => {
    setIsGatewayModalOpen(false);
    setSelectedGateway(null);
  };

  const handleUpdateGateway = (updatedGateway) => {
    setGatewayLedger((currentGateways) =>
      currentGateways.map((gateway) =>
        gateway.id === updatedGateway.id ? updatedGateway : gateway
      )
    );

    setSelectedGateway(updatedGateway);
  };

  const handleDeleteGateway = (gatewayToDelete) => {
    setGatewayLedger((currentGateways) =>
      currentGateways.filter(
        (gateway) => gateway.id !== gatewayToDelete.id
      )
    );

    closeGatewayModal();
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F5F6FB] p-4 font-sans text-slate-800 sm:p-6">
      {/* Page header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Payment Gateway Management
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Monitor, configure, and optimize your payment infrastructure in
            real-time.
          </p>
        </div>

        <button
          type="button"
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus size={15} />
          Add Payment Gateway
        </button>
      </div>

      {/* First stat row */}
      <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {statsRow1.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* Second stat row */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {statsRow2.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* Gateway profiles heading */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-800">
          Gateway Profiles
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-500"
          >
            <SlidersHorizontal size={12} />
            Status: Live
          </button>

          <button
            type="button"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-500"
          >
            Environment: All
          </button>
        </div>
      </div>

      {/* Gateway profile cards */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {gatewayProfiles.map((gateway) => {
          const Icon = gateway.icon;

          return (
            <div
              key={gateway.name}
              className={`rounded-xl border bg-white p-4 shadow-sm ${
                gateway.primary
                  ? "border-indigo-300 ring-1 ring-indigo-100"
                  : gateway.sandbox
                    ? "border-dashed border-slate-300"
                    : "border-slate-100"
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${gateway.iconBg}`}
                >
                  <Icon size={17} className={gateway.iconColor} />
                </span>

                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${gateway.badgeTone}`}
                >
                  {gateway.badge}
                </span>
              </div>

              <p className="text-sm font-semibold text-slate-800">
                {gateway.name}
              </p>

              <p className="mb-4 text-xs text-slate-400">
                {gateway.subtitle}
              </p>

              <p className="text-[11px] text-slate-400">Success Rate</p>

              <div className="flex items-center justify-between">
                <span
                  className={`flex items-center gap-1 text-xs font-medium ${gateway.statusTone}`}
                >
                  <Heart size={11} className="fill-current" />
                  {gateway.status}
                </span>
              </div>

              <p className="mt-1 text-lg font-bold text-slate-800">
                {gateway.success}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* Transaction performance */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-800">
              Transaction Performance
            </p>

            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-indigo-600" />
                Revenue
              </span>

              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-indigo-300" />
                Volume
              </span>
            </div>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={transactionPerformance} barGap={4}>
                <Bar
                  dataKey="volume"
                  fill="#C7D2FE"
                  radius={[4, 4, 0, 0]}
                />

                <Bar
                  dataKey="revenue"
                  fill="#4F46E5"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-1 flex justify-around text-xs text-slate-400">
            {transactionPerformance.map((item) => (
              <span key={item.day}>{item.day}</span>
            ))}
          </div>
        </div>

        {/* Method distribution */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <p className="mb-3 text-sm font-semibold text-slate-800">
            Method Distribution
          </p>

          <div className="relative mx-auto mb-4 h-32 w-32">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={methodDistribution}
                  dataKey="value"
                  innerRadius={44}
                  outerRadius={58}
                  startAngle={90}
                  endAngle={-270}
                >
                  {methodDistribution.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-base font-bold text-slate-800">UPI</p>
              <p className="text-[10px] text-slate-400">72% Global</p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-xs">
            {methodDistribution.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between"
              >
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />

                  {item.name}
                </span>

                <span className="font-medium text-slate-700">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed gateway ledger */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-700">
            Detailed Gateway Ledger
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Download gateway ledger"
              className="rounded-md p-1.5 text-slate-400 transition hover:bg-white hover:text-slate-600"
            >
              <Download size={15} />
            </button>

            <button
              type="button"
              aria-label="Refresh gateway ledger"
              className="rounded-md p-1.5 text-slate-400 transition hover:bg-white hover:text-slate-600"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={gatewayLedger}
          rowKey="id"
          emptyMessage="No gateways found"
          onRowClick={openGatewayModal}
        />
      </div>

      {/* Gateway details modal */}
      <GatewayDetailsModal
        gateway={selectedGateway}
        isOpen={isGatewayModalOpen}
        onClose={closeGatewayModal}
        onSave={handleUpdateGateway}
        onDelete={handleDeleteGateway}
      />
    </div>
  );
};

export default PaymentGateway;