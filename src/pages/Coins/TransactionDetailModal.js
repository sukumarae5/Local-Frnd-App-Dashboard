import React from "react";
import {
  X, Receipt, PhoneCall, Undo2, AlertTriangle, ShieldAlert, Zap,
} from "lucide-react";

/**
 * Transaction detail panel for a single row on the Coin Transactions
 * page. Mirrors the reference design: a solid indigo header banner with
 * the TX ID and close button, identity + status block, transaction sum,
 * Receipt/Related Call actions, a Reverse Transaction button, and a
 * Risk Monitoring card underneath.
 *
 * This is a persistent side panel, not an overlay modal — it sits in
 * its own column next to the table (wired from CoinTransactions.jsx),
 * so the table area resizes responsively when the panel opens/closes
 * instead of anything being dimmed behind it.
 */
function TransactionDetailModal({ txn, onClose }) {
  if (!txn) return null;

  const statusTone = {
    Successful: "text-emerald-600",
    Pending: "text-amber-600",
    Failed: "text-rose-600",
  };

  // Fallbacks below only cover fields the current mock row doesn't carry
  // yet (photo, internalId, category, device, timestamp, receiptUrl,
  // relatedCallId) — once transactions.service.js returns these for
  // real, the fallback branch simply never triggers.
  const photo = txn.photo || null;
  const initials = txn.avatar || txn.userName?.slice(0, 2).toUpperCase();
  const internalId = txn.internalId || "—";
  const category = txn.category || "—";
  const device = txn.device || "—";
  const timestamp = txn.timestamp || "—";

  return (
    <div className="space-y-4">
      {/* Transaction detail card */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between bg-indigo-600 px-4 py-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-indigo-100">
              Transaction Detail
            </p>
            <p className="text-sm font-bold text-white">{txn.txnId}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-white/80 hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          {/* Identity */}
          <div className="flex flex-col items-center text-center">
            {photo ? (
              <img src={photo} alt={txn.userName} className="h-14 w-14 rounded-full object-cover" />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-base font-semibold text-indigo-600">
                {initials}
              </span>
            )}
            <h3 className="mt-2 text-sm font-bold text-gray-800">{txn.userName}</h3>
            <p className="text-xs text-gray-400">@{txn.userName?.replace(" ", "")}</p>
          </div>

          {/* Meta */}
          <div className="space-y-2 border-t border-gray-100 pt-3 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-400">Status</span>
              <span className={`font-semibold ${statusTone[txn.status] || "text-gray-600"}`}>
                {txn.status?.toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">ID</span>
              <span className="font-medium text-gray-600">{internalId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Category</span>
              <span className="font-medium text-gray-600">{category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Device/IP</span>
              <span className="font-medium text-gray-600">{device}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Timestamp</span>
              <span className="font-medium text-gray-600">{timestamp}</span>
            </div>
          </div>

          {/* Sum */}
          <div className="rounded-xl bg-gray-50 p-3 text-center">
            <p className="text-[10px] uppercase tracking-wide text-gray-400">Transaction Sum</p>
            <p className={`text-lg font-bold ${txn.amount?.startsWith("+") ? "text-emerald-600" : "text-rose-600"}`}>
              {txn.amount} Coins
            </p>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2">
            <button data-unwired className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">
              <Receipt className="h-3.5 w-3.5" /> Receipt
            </button>
            <button data-unwired className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">
              <PhoneCall className="h-3.5 w-3.5" /> Related Call
            </button>
          </div>

          <button data-unwired className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-100">
            <Undo2 className="h-4 w-4" /> Reverse Transaction
          </button>
        </div>
      </div>

      {/* Risk monitoring */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
        <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-700">
          <AlertTriangle className="h-3.5 w-3.5" /> Risk Monitoring
        </h3>
        <div className="space-y-3">
          <div className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-amber-500" />
            <div>
              <p className="text-xs font-semibold text-gray-700">Suspicious Activity</p>
              <p className="text-xs text-gray-500">
                Account #6572 unusual high-value transfer flagged for review.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Zap className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-amber-500" />
            <div>
              <p className="text-xs font-semibold text-gray-700">Velocity Alert</p>
              <p className="text-xs text-gray-500">
                User #4370 completed 5 transactions in a minute.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TransactionDetailModal;