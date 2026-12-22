import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  ChevronDown,
  Download,
  RefreshCw,
  RotateCcw,
  X,
} from "lucide-react";

const TransactionReportsModelbox = ({
  isOpen,
  transaction,
  onClose,
  onDownloadInvoice,
  onRefund,
  onReVerify,
}) => {
  const [showMetadata, setShowMetadata] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setShowMetadata(false);
    }
  }, [isOpen]);

  if (
    !isOpen ||
    !transaction ||
    typeof document === "undefined"
  ) {
    return null;
  }

  const isSuccessful =
    transaction.status === "Successful";

  const statusConfig = isSuccessful
    ? {
        iconBg: "bg-emerald-50",
        iconColor: "text-emerald-600",
        titleColor: "text-emerald-600",
        title: "Payment Successful",
      }
    : transaction.status === "Pending"
      ? {
          iconBg: "bg-amber-50",
          iconColor: "text-amber-600",
          titleColor: "text-amber-600",
          title: "Payment Pending",
        }
      : {
          iconBg: "bg-red-50",
          iconColor: "text-red-600",
          titleColor: "text-red-600",
          title: "Payment Failed",
        };

  const paymentId =
    transaction.paymentId || "pay_0KnS7L2j9zXp";

  const orderId =
    transaction.orderId || "order_92384723";

  const email =
    transaction.email ||
    "rahul.s@gmail.com";

  const settlement =
    transaction.settlement || "Initiated";

  const baseAmount =
    transaction.baseAmount ||
    transaction.amount ||
    "₹1,500.00";

  const convenienceFee =
    transaction.convenienceFee ||
    transaction.fee ||
    "₹25.00";

  const gst =
    transaction.gst || "₹270.00";

  const totalNet =
    transaction.totalNet ||
    transaction.net ||
    "₹1,205.00";

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* Background overlay */}
      <button
        type="button"
        aria-label="Close transaction details"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-slate-950/30 backdrop-blur-[2px]"
      />

      {/* Right drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-detail-title"
        className="
          absolute right-0 top-0
          flex h-full w-full flex-col
          border-l border-slate-200
          bg-white
          shadow-[-20px_0_48px_rgba(15,23,42,0.16)]
          sm:w-[320px]
        "
      >
        {/* Header */}
        <header className="flex h-[62px] shrink-0 items-center justify-between border-b border-slate-200 px-4">
          <div>
            <h2
              id="transaction-detail-title"
              className="text-[11px] font-bold text-slate-800"
            >
              Transaction Detail
            </h2>

            <p className="mt-0.5 text-[10px] font-semibold text-indigo-600">
              #{transaction.transId}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="
              flex h-8 w-8 items-center justify-center
              rounded-lg text-slate-700
              transition hover:bg-slate-100
            "
          >
            <X size={17} />
          </button>
        </header>

        {/* Scrollable content */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {/* Payment status box */}
          <section className="flex min-h-[122px] flex-col items-center justify-center rounded-[12px] border border-dashed border-indigo-200 bg-[#FBFCFF]">
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-full ${statusConfig.iconBg}`}
            >
              <CheckCircle2
                size={25}
                className={statusConfig.iconColor}
              />
            </span>

            <p className="mt-3 text-[13px] font-bold text-slate-800">
              {transaction.amount}
            </p>

            <p
              className={`mt-0.5 text-[9px] font-semibold ${statusConfig.titleColor}`}
            >
              {statusConfig.title}
            </p>
          </section>

          {/* Transaction information */}
          <section className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4">
            <div>
              <p className="text-[8px] font-medium uppercase tracking-wide text-slate-400">
                Payment ID
              </p>

              <p className="mt-1 break-all text-[9px] font-semibold text-slate-700">
                {paymentId}
              </p>
            </div>

            <div>
              <p className="text-[8px] font-medium uppercase tracking-wide text-slate-400">
                Gateway
              </p>

              <p className="mt-1 text-[9px] font-semibold text-slate-700">
                {transaction.gateway}
              </p>
            </div>

            <div>
              <p className="text-[8px] font-medium uppercase tracking-wide text-slate-400">
                Order ID
              </p>

              <p className="mt-1 break-all text-[9px] font-semibold text-slate-700">
                {orderId}
              </p>
            </div>

            <div>
              <p className="text-[8px] font-medium uppercase tracking-wide text-slate-400">
                Method
              </p>

              <p className="mt-1 text-[9px] font-semibold text-slate-700">
                {transaction.method}
              </p>
            </div>

            <div>
              <p className="text-[8px] font-medium uppercase tracking-wide text-slate-400">
                User Email
              </p>

              <p className="mt-1 break-all text-[9px] font-semibold text-slate-700">
                {email}
              </p>
            </div>

            <div>
              <p className="text-[8px] font-medium uppercase tracking-wide text-slate-400">
                Settlement
              </p>

              <span className="mt-1 inline-flex rounded-md bg-indigo-50 px-2 py-1 text-[8px] font-semibold text-indigo-600">
                {settlement}
              </span>
            </div>
          </section>

          {/* Divider */}
          <div className="my-4 h-px bg-slate-200" />

          {/* Payment breakdown */}
          <section>
            <h3 className="text-[10px] font-semibold text-slate-800">
              Payment Breakdown
            </h3>

            <div className="mt-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[9px] text-slate-500">
                  Base Amount
                </span>

                <span className="text-[9px] font-medium text-slate-700">
                  {baseAmount}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[9px] text-slate-500">
                  Convenience Fee
                </span>

                <span className="text-[9px] font-medium text-slate-700">
                  {convenienceFee}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[9px] text-slate-500">
                  GST (18%)
                </span>

                <span className="text-[9px] font-medium text-slate-700">
                  {gst}
                </span>
              </div>

              <div className="h-px bg-slate-200" />

              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-800">
                  Total Net
                </span>

                <span className="text-[10px] font-bold text-indigo-600">
                  {totalNet}
                </span>
              </div>
            </div>
          </section>

          {/* Raw Metadata */}
          <section className="mt-5">
            <button
              type="button"
              onClick={() =>
                setShowMetadata((current) => !current)
              }
              className="
                flex h-10 w-full items-center justify-between
                rounded-[9px] bg-[#ECEEEF]
                px-3 text-[9px] font-bold
                uppercase tracking-wide text-slate-700
                transition hover:bg-slate-200
              "
            >
              View Raw Metadata

              <ChevronDown
                size={14}
                className={`transition-transform ${
                  showMetadata
                    ? "rotate-180"
                    : ""
                }`}
              />
            </button>

            {showMetadata && (
              <div className="mt-2 overflow-hidden rounded-lg bg-slate-900 p-3">
                <pre className="overflow-x-auto whitespace-pre-wrap break-all text-[8px] leading-4 text-slate-200">
{JSON.stringify(
  {
    transaction_id: transaction.transId,
    payment_id: paymentId,
    order_id: orderId,
    user: transaction.user,
    rj: transaction.rj,
    gateway: transaction.gateway,
    method: transaction.method,
    amount: transaction.amount,
    fee: transaction.fee,
    gst: transaction.gst,
    net: transaction.net,
    status: transaction.status,
    date: transaction.date,
    time: transaction.time,
  },
  null,
  2
)}
                </pre>
              </div>
            )}
          </section>
        </div>

        {/* Sticky Footer */}
        <footer className="shrink-0 border-t border-slate-200 bg-[#F8FAFF] px-4 py-3">
          <button
            type="button"
            onClick={() =>
              onDownloadInvoice?.(transaction)
            }
            className="
              flex h-10 w-full items-center justify-center gap-2
              rounded-[9px] bg-indigo-600
              text-[9px] font-semibold text-white
              shadow-md shadow-indigo-200
              transition hover:bg-indigo-700
            "
          >
            <Download size={13} />

            Download Tax Invoice
          </button>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                onRefund?.(transaction)
              }
              className="
                flex h-9 items-center justify-center gap-1.5
                rounded-[9px] border border-red-300
                bg-white text-[8px] font-semibold
                text-red-600
                transition hover:bg-red-50
              "
            >
              <RotateCcw size={11} />

              Process Refund
            </button>

            <button
              type="button"
              onClick={() =>
                onReVerify?.(transaction)
              }
              className="
                flex h-9 items-center justify-center gap-1.5
                rounded-[9px] border border-slate-200
                bg-white text-[8px] font-semibold
                text-slate-700
                transition hover:bg-slate-50
              "
            >
              <RefreshCw size={11} />

              Re-verify Gateway
            </button>
          </div>
        </footer>
      </aside>
    </div>,
    document.body
  );
};

export default TransactionReportsModelbox;