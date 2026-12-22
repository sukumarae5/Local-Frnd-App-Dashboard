import React, { useState } from "react";
import {
  ChevronRight,
  Ban,
  UserX,
  Landmark,
  Search,
  X,
  Copy,
  Send,
  Mail,
  CircleDot,
  CheckCircle2,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Mock data — swap this out for real API data later
// ---------------------------------------------------------------------------

const STATS_PRIMARY = [
  { label: "Total Failed", value: "12,350", delta: "+12% from last month", deltaTone: "up" },
  { label: "Failed Amount", value: "₹12.5L", delta: "-5% vs Yesterday", deltaTone: "down", highlighted: true },
  { label: "Today's Failures", value: "80", delta: "-5% vs Yesterday", deltaTone: "down" },
];

const STATS_SECONDARY = [
  { label: "Gateway Errors", value: "3,201", icon: Ban },
  { label: "User Cancelled", value: "5,410", icon: UserX },
  { label: "Bank Declined", value: "3,739", icon: Landmark },
];

const FAILED_PAYMENTS = [
  {
    id: "PAY-200101",
    user: { name: "Rahul Sharma", email: "rahul.s@example.com", tag: "PRO USER" },
    product: "500 Coins",
    amount: "₹499",
    gateway: "Razorpay",
    paymentMode: "Credit Card (Visa)",
    errorCode: "ERR_BANK_901",
    errorMessage:
      "The issuing bank has declined the transaction due to insufficient funds or security flags on the user's card.",
    gatewayResponse: {
      pg: "razorpay",
      status: "failed",
      error: {
        code: "BAD_REQUEST_ERROR",
        description: "Payment declined by bank",
        source: "bank",
        step: "payment_authorization",
      },
    },
    timeline: [
      { label: "Initiated", time: "12:04 PM", state: "done" },
      { label: "Auth Started", time: "12:04 PM", state: "done" },
      { label: "Gateway Response", time: "12:05 PM", state: "done" },
      { label: "Failed", time: "12:05 PM", state: "failed" },
      { label: "User Notified", time: "12:05 PM", state: "done" },
      { label: "Support Ticket Created", time: "Pending", state: "pending" },
    ],
  },
  {
    id: "PAY-200102",
    user: { name: "Ananya Verma", email: "ananya.v@example.com", tag: "PRO USER" },
    product: "VIP Pass",
    amount: "₹1,299",
    gateway: "PhonePe",
    paymentMode: "UPI",
    errorCode: "ERR_UPI_204",
    errorMessage: "The user cancelled the UPI collect request before it was approved.",
    gatewayResponse: {
      pg: "phonepe",
      status: "failed",
      error: {
        code: "PAYMENT_DECLINED",
        description: "Transaction cancelled by user",
        source: "customer",
        step: "payment_authorization",
      },
    },
    timeline: [
      { label: "Initiated", time: "11:41 AM", state: "done" },
      { label: "Auth Started", time: "11:41 AM", state: "done" },
      { label: "Gateway Response", time: "11:43 AM", state: "done" },
      { label: "Failed", time: "11:43 AM", state: "failed" },
      { label: "User Notified", time: "11:43 AM", state: "done" },
      { label: "Support Ticket Created", time: "Pending", state: "pending" },
    ],
  },
  {
    id: "PAY-200103",
    user: { name: "Vikram Singh", email: "vikram.s@example.com", tag: "NEW USER" },
    product: "100 Coins",
    amount: "₹99",
    gateway: "Razorpay",
    paymentMode: "Debit Card (RuPay)",
    errorCode: "ERR_BANK_552",
    errorMessage: "The issuing bank flagged the card for suspected fraud and blocked the transaction.",
    gatewayResponse: {
      pg: "razorpay",
      status: "failed",
      error: {
        code: "GATEWAY_ERROR",
        description: "Card blocked by issuing bank",
        source: "bank",
        step: "payment_authorization",
      },
    },
    timeline: [
      { label: "Initiated", time: "10:58 AM", state: "done" },
      { label: "Auth Started", time: "10:58 AM", state: "done" },
      { label: "Gateway Response", time: "10:59 AM", state: "done" },
      { label: "Failed", time: "10:59 AM", state: "failed" },
      { label: "User Notified", time: "10:59 AM", state: "done" },
      { label: "Support Ticket Created", time: "Pending", state: "pending" },
    ],
  },
  {
    id: "PAY-200104",
    user: { name: "Sneha Kapoor", email: "sneha.k@example.com", tag: "PRO USER" },
    product: "Super Pack",
    amount: "₹249",
    gateway: "Cashfree",
    paymentMode: "Net Banking",
    errorCode: "ERR_TIMEOUT_009",
    errorMessage: "The bank's net banking page timed out before the user completed authentication.",
    gatewayResponse: {
      pg: "cashfree",
      status: "failed",
      error: {
        code: "TIMEOUT_ERROR",
        description: "Session expired at bank page",
        source: "bank",
        step: "payment_authorization",
      },
    },
    timeline: [
      { label: "Initiated", time: "09:22 AM", state: "done" },
      { label: "Auth Started", time: "09:22 AM", state: "done" },
      { label: "Gateway Response", time: "09:26 AM", state: "done" },
      { label: "Failed", time: "09:26 AM", state: "failed" },
      { label: "User Notified", time: "09:26 AM", state: "done" },
      { label: "Support Ticket Created", time: "Pending", state: "pending" },
    ],
  },
];

function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// ---------------------------------------------------------------------------
// TransactionDetailsModal — separate component, slides in from the right
// ---------------------------------------------------------------------------

function TransactionDetailsModal({ payment, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!payment) return null;

  const handleCopy = () => {
    const text = JSON.stringify(payment.gatewayResponse, null, 2);
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />

      {/* panel */}
      <div className="relative z-50 h-full w-full max-w-sm bg-white shadow-2xl flex flex-col animate-in slide-in-from-right">
        {/* header */}
        <div className="flex items-start justify-between px-5 pt-5 pb-4 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-400 tracking-wide">TRANSACTION DETAILS</p>
            <p className="text-base font-semibold text-slate-800 mt-0.5">{payment.id}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close transaction details"
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md p-1 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* user */}
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-semibold text-sm shrink-0">
              {initials(payment.user.name)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">{payment.user.name}</p>
              <p className="text-xs text-slate-400 truncate">{payment.user.email}</p>
              <span className="inline-block mt-1 text-[10px] font-semibold tracking-wide text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                {payment.user.tag}
              </span>
            </div>
          </div>

          {/* amount / product / gateway / mode */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] text-slate-400 mb-0.5">Amount</p>
              <p className="text-sm font-semibold text-slate-800">{payment.amount}.00</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 mb-0.5">Product</p>
              <p className="text-sm font-semibold text-slate-800">{payment.product}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 mb-0.5">Gateway</p>
              <p className="text-sm font-semibold text-slate-800">{payment.gateway}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 mb-0.5">Payment Mode</p>
              <p className="text-sm font-semibold text-slate-800">{payment.paymentMode}</p>
            </div>
          </div>

          {/* error banner */}
          <div className="rounded-lg border border-red-100 bg-red-50 px-3.5 py-3">
            <p className="text-xs font-semibold text-red-600">{payment.errorCode}</p>
            <p className="text-xs text-red-500 leading-relaxed mt-1">{payment.errorMessage}</p>
          </div>

          {/* gateway response */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[11px] font-medium text-slate-400 tracking-wide">GATEWAY RESPONSE</p>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:text-indigo-700"
              >
                <Copy size={12} />
                {copied ? "Copied" : "Copy JSON"}
              </button>
            </div>
            <pre className="text-[11px] leading-relaxed text-emerald-300 bg-slate-900 rounded-lg p-3 overflow-x-auto">
{JSON.stringify(payment.gatewayResponse, null, 2)}
            </pre>
          </div>

          {/* timeline */}
          <div>
            <p className="text-[11px] font-medium text-slate-400 tracking-wide mb-3">TRANSACTION TIMELINE</p>
            <ul className="space-y-3">
              {payment.timeline.map((step, i) => (
                <li key={i} className="flex items-center gap-3">
                  {step.state === "pending" ? (
                    <span className="h-2 w-2 rounded-full border border-slate-300 shrink-0" />
                  ) : (
                    <CircleDot
                      size={14}
                      className={step.state === "failed" ? "text-red-500 shrink-0" : "text-emerald-500 shrink-0"}
                    />
                  )}
                  <span
                    className={
                      step.state === "pending"
                        ? "text-xs text-slate-300"
                        : step.state === "failed"
                        ? "text-xs font-medium text-red-500"
                        : "text-xs font-medium text-slate-700"
                    }
                  >
                    {step.label}
                  </span>
                  <span className="ml-auto text-[11px] text-slate-300">{step.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* footer actions */}
        <div className="flex items-center gap-2 px-5 py-4 border-t border-slate-100">
          <button className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg py-2.5 transition-colors">
            <Send size={15} />
            Send Retry Link
          </button>
          <button
            aria-label="Email user"
            className="h-10 w-10 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
          >
            <Mail size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// StatCard — small presentational helper
// ---------------------------------------------------------------------------

function StatCard({ label, value, delta, deltaTone, highlighted }) {
  return (
    <div
      className={
        "rounded-xl bg-white p-4 " +
        (highlighted ? "border-2 border-indigo-500" : "border border-slate-100")
      }
    >
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-2xl font-semibold text-slate-800 mt-1">{value}</p>
      {delta && (
        <p className={"text-xs mt-1 font-medium " + (deltaTone === "up" ? "text-emerald-500" : "text-emerald-500")}>
          {delta}
        </p>
      )}
    </div>
  );
}

function IconStatCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl bg-white border border-slate-100 p-4 flex items-center gap-3">
      <div className="h-9 w-9 rounded-full bg-red-50 text-red-400 flex items-center justify-center shrink-0">
        <Icon size={16} />
      </div>
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-lg font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// FailedPayments — main page
// ---------------------------------------------------------------------------

export default function Failed() {
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");

  const selectedPayment = FAILED_PAYMENTS.find((p) => p.id === selectedId) || null;

  const rows = FAILED_PAYMENTS.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return p.id.toLowerCase().includes(q) || p.user.name.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="max-w-6xl mx-auto px-6 py-6">
        {/* breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-3">
          <span>Dashboard</span>
          <ChevronRight size={12} />
          <span>Payments</span>
          <ChevronRight size={12} />
          <span className="text-slate-600 font-medium">Failed Payments</span>
        </div>

        {/* title */}
        <h1 className="text-2xl font-semibold text-red-500">Failed Payments</h1>
        <p className="text-sm text-slate-400 mt-1 max-w-xl">
          Monitor failed payment transactions, investigate gateway errors, and help users complete
          successful payments.
        </p>

        {/* primary stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
          {STATS_PRIMARY.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>

        {/* secondary stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
          {STATS_SECONDARY.map((s) => (
            <IconStatCard key={s.label} {...s} />
          ))}
        </div>

        {/* filters */}
        <div className="rounded-xl bg-white border border-slate-100 p-4 mt-6">
          <p className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-3">
            <Search size={14} />
            Search & Filters
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <div>
              <p className="text-[11px] text-slate-400 mb-1">Payment ID</p>
              <input
                placeholder="e.g. PAY-200101"
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 text-slate-600 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300"
              />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 mb-1">Failure Reason</p>
              <select className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300">
                <option>All Reasons</option>
              </select>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 mb-1">Gateway</p>
              <select className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300">
                <option>All Gateways</option>
              </select>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 mb-1">Retry Status</p>
              <select className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300">
                <option>Any</option>
              </select>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 mb-1">Date Range</p>
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  className="w-full text-sm border border-slate-200 rounded-lg px-2 py-2 text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300"
                />
                <input
                  type="date"
                  className="w-full text-sm border border-slate-200 rounded-lg px-2 py-2 text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300"
                />
              </div>
            </div>
          </div>
        </div>

        {/* table */}
        <div className="rounded-xl bg-white border border-slate-100 mt-6 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100">
            <p className="text-sm font-medium text-slate-700">Recent Failures</p>
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users or IDs..."
                className="text-sm border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 w-56 text-slate-600 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300"
              />
            </div>
          </div>

          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] text-slate-400 border-b border-slate-100">
                <th className="font-medium px-4 py-2.5">Payment ID</th>
                <th className="font-medium px-4 py-2.5">User Profile</th>
                <th className="font-medium px-4 py-2.5">Product</th>
                <th className="font-medium px-4 py-2.5">Amount</th>
                <th className="font-medium px-4 py-2.5">Gateway</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className="border-b border-slate-50 last:border-0 cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-indigo-600">{p.id}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[10px] font-semibold">
                        {initials(p.user.name)}
                      </div>
                      <span className="text-slate-600">{p.user.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{p.product}</td>
                  <td className="px-4 py-3 text-slate-600">{p.amount}</td>
                  <td className="px-4 py-3 text-slate-600">{p.gateway}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex items-center justify-between px-4 py-3.5 border-t border-slate-100">
            <p className="text-xs text-slate-400">Showing 1 to 4 of 12,350 failures</p>
            <div className="flex items-center gap-1.5 text-xs">
              <button className="px-2 py-1 rounded text-slate-400 hover:bg-slate-50">Prev</button>
              <button className="h-6 w-6 rounded bg-indigo-600 text-white font-medium">1</button>
              <button className="h-6 w-6 rounded text-slate-500 hover:bg-slate-50">2</button>
              <button className="h-6 w-6 rounded text-slate-500 hover:bg-slate-50">3</button>
              <button className="px-2 py-1 rounded text-slate-500 hover:bg-slate-50">Next</button>
            </div>
          </div>
        </div>
      </div>

      <TransactionDetailsModal payment={selectedPayment} onClose={() => setSelectedId(null)} />
    </div>
  );
}