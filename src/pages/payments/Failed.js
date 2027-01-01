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
} from "lucide-react";
import usePayments, { money, count, title, day, time } from './usePayments';

// ---------------------------------------------------------------------------
// Mock data — swap this out for real API data later
// ---------------------------------------------------------------------------

const STATS_PRIMARY = (s) => [
  { label: "Total Failed", value: count(s.failedCount) },
  { label: "Failed Amount", value: "—", highlighted: true },
  { label: "Today's Failures", value: "—" },
];

const STATS_SECONDARY = (s) => [
  { label: "Gateway Errors", value: "—", icon: Ban },
  { label: "User Cancelled", value: "—", icon: UserX },
  { label: "Bank Declined", value: "—", icon: Landmark },
];

const toRow = (p) => ({
  id: p.displayCode || p.id,
  user: { name: p.user?.fullName || "Unknown user", email: p.user?.mobile || "", tag: "" },
  product: title(p.type),
  amount: money(p.totalAmount),
  gateway: title(p.gateway),
  paymentMode: title(p.paymentMethod),
  errorCode: p.failureCode || "—",
  errorMessage: p.failureReason || "No reason recorded",
  gatewayResponse: { orderId: p.orderId, paymentId: p.paymentId, failureCode: p.failureCode, failureReason: p.failureReason },
  timeline: [
    { label: "Initiated", time: `${day(p.initiatedAt)} ${time(p.initiatedAt)}`, state: "done" },
    { label: "Failed", time: `${day(p.completedAt || p.updatedAt)} ${time(p.completedAt || p.updatedAt)}`, state: "failed" },
  ],
});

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
          <button data-unwired className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg py-2.5 transition-colors">
            <Send size={15} />
            Send Retry Link
          </button>
          <button data-unwired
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
  const [page, setPage] = useState(1);
  const { payments, total, stats } = usePayments({ status: "failed", page, search });
  const FAILED_PAYMENTS = payments.map(toRow);

  const selectedPayment = FAILED_PAYMENTS.find((p) => p.id === selectedId) || null;

  const rows = FAILED_PAYMENTS;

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
          {STATS_PRIMARY(stats).map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>

        {/* secondary stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
          {STATS_SECONDARY(stats).map((s) => (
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
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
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
            <div className="flex items-center justify-end gap-3 py-3 text-xs text-slate-500">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="disabled:opacity-40">Prev</button>
          <span>Page {page} of {Math.max(1, Math.ceil(total / 10))} · {count(total)} payments</span>
          <button disabled={page * 10 >= total} onClick={() => setPage(page + 1)} className="disabled:opacity-40">Next</button>
        </div>
          </div>
        </div>
      </div>

      <TransactionDetailsModal payment={selectedPayment} onClose={() => setSelectedId(null)} />
    </div>
  );
}