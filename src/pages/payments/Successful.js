import React, { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  X,
  CheckCircle2,
  Download,
} from "lucide-react";
import usePayments, { money, count, title, day, time } from './usePayments';

// ---------------------------------------------------------------------------
// Mock data — swap this out for real API data later
// ---------------------------------------------------------------------------

const STATS_PRIMARY = (s) => [
  { label: "TOTAL SUCCESSFUL", value: count(s.successCount) },
  { label: "TOTAL REVENUE", value: money(s.totalRevenue), highlighted: true },
  { label: "TODAY'S REVENUE", value: money(s.todayRevenue) },
];

const STATS_SECONDARY = (s) => [
  { label: "COIN PURCHASES", value: "—" },
  { label: "WALLET RECHARGES", value: "—" },
  { label: "SUBSCRIPTIONS", value: "—" },
];

const CHART_VALUES = [];

const toRow = (p) => ({
  id: p.displayCode || p.id,
  user: { name: p.user?.fullName || "Unknown user", email: p.user?.mobile || "", userId: p.user?.id ? `ID ${p.user.id}` : "" },
  product: title(p.type),
  coupon: p.coupon,
  productTag: title(p.paymentMethod),
  amount: money(p.totalAmount),
  gateway: title(p.gateway),
  status: "Successful",
  date: day(p.completedAt || p.createdAt),
  time: time(p.completedAt || p.createdAt),
  orderId: p.orderId || "—",
  txnId: p.paymentId || "—",
  settlementStatus: "Not tracked",
  timeline: [
    ["Initiated", p.initiatedAt],
    ["Authorized", p.authorizedAt],
    ["Successful", p.completedAt],
  ].filter(([, at]) => at).map(([label, at]) => ({ label, time: `${day(at)} ${time(at)}` })),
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
  if (!payment) return null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />

      {/* panel */}
      <div className="relative z-50 h-full w-full max-w-sm bg-white shadow-2xl flex flex-col">
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <p className="text-sm font-semibold text-indigo-600">{payment.id}</p>
          <button
            onClick={onClose}
            aria-label="Close transaction details"
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md p-1 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* amount paid */}
          <div className="rounded-xl bg-slate-50 border border-slate-100 px-4 py-4 text-center">
            <p className="text-[11px] text-slate-400 tracking-wide">AMOUNT PAID</p>
            <p className="text-2xl font-semibold text-slate-800 mt-1">{payment.amount}</p>
            <span className="inline-flex items-center gap-1 mt-2 text-[11px] font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              <CheckCircle2 size={12} />
              VERIFIED &amp; SETTLED
            </span>
          </div>

          {/* transaction info */}
          <div>
            <p className="text-[11px] font-medium text-slate-400 tracking-wide mb-2">TRANSACTION INFO</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] text-slate-400 mb-0.5">Order ID</p>
                <p className="text-sm font-medium text-slate-700">{payment.orderId}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400 mb-0.5">Transaction ID</p>
                <p className="text-sm font-medium text-slate-700">{payment.txnId}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400 mb-0.5">Payment Gateway</p>
                <p className="text-sm font-medium text-slate-700">{payment.gateway}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400 mb-0.5">Settlement Status</p>
                <p className="text-sm font-medium text-emerald-600">{payment.settlementStatus}</p>
              </div>
            </div>
          </div>

          {/* coupon */}
          <div className="rounded-xl border border-slate-100 px-3.5 py-3">
            <p className="text-[11px] text-slate-400 mb-1">Coupon</p>
            {payment.coupon ? (
              <div className="space-y-1 text-sm text-slate-700">
                <div className="flex justify-between">
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600">{payment.coupon.code} applied</span>
                  <span className="text-slate-500">{payment.coupon.offerName}</span>
                </div>
                <div className="flex justify-between"><span>Plan price</span><span>₹{payment.coupon.originalAmount}</span></div>
                <div className="flex justify-between text-emerald-600"><span>Discount</span><span>- ₹{payment.coupon.discount}</span></div>
                <div className="flex justify-between text-emerald-600"><span>Bonus coins</span><span>+ {payment.coupon.bonusCoins}</span></div>
                <div className="flex justify-between font-semibold"><span>Paid</span><span>{payment.amount}</span></div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">No coupon used</p>
            )}
          </div>

          {/* user */}
          <div className="flex items-center gap-3 rounded-xl border border-slate-100 px-3.5 py-3">
            <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-semibold text-sm shrink-0">
              {initials(payment.user.name)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">{payment.user.name}</p>
              <p className="text-xs text-slate-400 truncate">{payment.user.email}</p>
            </div>
          </div>

          {/* timeline */}
          <div>
            <p className="text-[11px] font-medium text-slate-400 tracking-wide mb-3">ACTIVITY TIMELINE</p>
            <ul className="space-y-3">
              {payment.timeline.map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-slate-700">{step.label}</p>
                    <p className="text-[11px] text-slate-400">{step.time}</p>
                    {step.link && (
                      <button data-unwired className="flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:text-indigo-700 mt-0.5">
                        <Download size={11} />
                        Download {step.link}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* footer actions */}
        <div className="flex items-center gap-2 px-5 py-4 border-t border-slate-100">
          <button data-unwired className="flex-1 text-sm font-medium rounded-lg py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
            Support Ticket
          </button>
          <button data-unwired className="flex-1 text-sm font-medium rounded-lg py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white transition-colors">
            Approve Refund
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// StatCard — small presentational helpers
// ---------------------------------------------------------------------------

function StatCard({ label, value, delta, deltaTone, highlighted }) {
  return (
    <div
      className={
        "rounded-xl bg-white p-4 " +
        (highlighted ? "border-2 border-indigo-500" : "border border-slate-100")
      }
    >
      <p className="text-[11px] font-medium text-slate-400 tracking-wide">{label}</p>
      <div className="flex items-baseline gap-2 mt-1">
        <p className="text-2xl font-semibold text-slate-800">{value}</p>
        {delta && (
          <span
            className={
              "text-xs font-medium " + (deltaTone === "up" ? "text-emerald-500" : "text-red-400")
            }
          >
            {deltaTone === "up" ? "↗" : "↘"} {delta}
          </span>
        )}
      </div>
    </div>
  );
}

function SmallStatCard({ label, value }) {
  return (
    <div className="rounded-xl bg-white border border-slate-100 p-4">
      <p className="text-[11px] font-medium text-slate-400 tracking-wide">{label}</p>
      <p className="text-xl font-semibold text-slate-800 mt-1">{value}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Successful — main page
// ---------------------------------------------------------------------------

export default function Successful() {
  const [selectedId, setSelectedId] = useState(null);
  const [selectedRows, setSelectedRows] = useState({});
  const [range, setRange] = useState("Daily");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { payments, total, stats } = usePayments({ status: "success", page, search });
  const SUCCESSFUL_PAYMENTS = payments.map(toRow);

  const selectedPayment = SUCCESSFUL_PAYMENTS.find((p) => p.id === selectedId) || null;

  const rows = SUCCESSFUL_PAYMENTS;

  const toggleRow = (id) => {
    setSelectedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="max-w-6xl mx-auto px-6 py-6">
        {/* title */}
        <h1 className="text-2xl font-semibold text-emerald-600">Successful Payments</h1>
        <p className="text-sm text-slate-400 mt-1 max-w-xl">
          Monitor completed payment transactions, revenue collection, payment confirmations, and
          financial settlements across all product tiers.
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
            <SmallStatCard key={s.label} {...s} />
          ))}
        </div>

        {/* revenue analytics */}
        <div className="rounded-xl bg-white border border-slate-100 p-4 mt-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-slate-700">Revenue Analytics</p>
            <div className="flex items-center gap-1 text-xs">
              {["Daily", "Weekly", "Monthly"].map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={
                    "px-2.5 py-1 rounded-md " +
                    (range === r ? "bg-indigo-50 text-indigo-600 font-medium" : "text-slate-400 hover:bg-slate-50")
                  }
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end gap-3 h-40">
            {CHART_VALUES.map((v, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-md bg-indigo-200"
                style={{ height: `${v}%` }}
              />
            ))}
          </div>
        </div>

        {/* table */}
        <div className="rounded-xl bg-white border border-slate-100 mt-6 overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100">
            <div className="relative flex-1 max-w-xs">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search Payment ID, Order ID, or User ID"
                className="w-full text-sm border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-slate-600 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300"
              />
            </div>
            <button data-unwired className="flex items-center gap-1.5 text-xs font-medium text-slate-500 border border-slate-200 rounded-lg px-3 py-1.5 hover:bg-slate-50">
              <SlidersHorizontal size={13} />
              Advanced Filters
            </button>
          </div>

          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] text-slate-400 border-b border-slate-100">
                <th className="font-medium px-4 py-2.5 w-8"></th>
                <th className="font-medium px-4 py-2.5">Payment ID</th>
                <th className="font-medium px-4 py-2.5">User Profile</th>
                <th className="font-medium px-4 py-2.5">Product / Plan</th>
                <th className="font-medium px-4 py-2.5">Amount</th>
                <th className="font-medium px-4 py-2.5">Gateway</th>
                <th className="font-medium px-4 py-2.5">Status</th>
                <th className="font-medium px-4 py-2.5">Date &amp; Time</th>
                <th className="font-medium px-4 py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={!!selectedRows[p.id]}
                      onChange={() => toggleRow(p.id)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-200"
                    />
                  </td>
                  <td className="px-4 py-3 font-medium text-indigo-600">{p.id}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[10px] font-semibold">
                        {initials(p.user.name)}
                      </div>
                      <div>
                        <p className="text-slate-700 font-medium leading-tight">{p.user.name}</p>
                        <p className="text-[11px] text-slate-400 leading-tight">{p.user.userId}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-slate-700 leading-tight">{p.product}</p>
                    {p.coupon && (
                      <span className="mr-1 inline-block text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                        {p.coupon.code}
                      </span>
                    )}
                    <span className="inline-block mt-0.5 text-[10px] font-medium text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded">
                      {p.productTag}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700 font-medium">{p.amount}</td>
                  <td className="px-4 py-3 text-slate-600">{p.gateway}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    <p className="leading-tight">{p.date}</p>
                    <p className="text-[11px] text-slate-400 leading-tight">{p.time}</p>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setSelectedId(p.id)}
                      className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                    >
                    View Details
                    </button>
                </td>
                </tr>
            ))}
            </tbody>
        </table>
        <div className="flex items-center justify-end gap-3 py-3 text-xs text-slate-500">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="disabled:opacity-40">Prev</button>
          <span>Page {page} of {Math.max(1, Math.ceil(total / 10))} · {count(total)} payments</span>
          <button disabled={page * 10 >= total} onClick={() => setPage(page + 1)} className="disabled:opacity-40">Next</button>
        </div>
        </div>
    </div>

    <TransactionDetailsModal payment={selectedPayment} onClose={() => setSelectedId(null)} />
    </div>
  );
}