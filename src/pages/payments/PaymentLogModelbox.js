import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Copy,
  RotateCcw,
  ShieldAlert,
  X,
} from "lucide-react";

const metadataBoxClass =
  "rounded-xl bg-[#EEF3FF] px-4 py-3 text-xs text-slate-600";

const timelineConfig = {
  initiated: {
    title: "Payment Initiated",
    time: "10:17:41 AM",
    color: "bg-emerald-500",
    titleClass: "text-slate-800",
    textClass: "text-slate-400",
  },
  authorized: {
    title: "Authorized",
    time: "10:17:42 AM",
    color: "bg-emerald-500",
    titleClass: "text-slate-800",
    textClass: "text-slate-400",
  },
  timeout: {
    title: "Gateway Timeout",
    time: "10:17:43 AM",
    color: "bg-red-400",
    titleClass: "text-red-500",
    textClass: "text-red-400",
    description: "The remote server did not respond in time (504).",
  },
  retry: {
    title: "Retry Scheduled",
    time: "",
    color: "bg-orange-400",
    titleClass: "text-slate-800",
    textClass: "text-slate-500",
    description: "Next attempt in 5 mins...",
  },
};

const defaultLog = {
  logId: "LOG-99282",
  traceId: "tr_88219af2",
  requestId: "req_992",
  endpoint: "/v1/payments/capture",
  payload: {
    payment_id: "PAY-100002",
    gateway: "PhonePe",
    error: {
      code: "api_timeout",
      message: "PhonePe capture request timed out",
    },
    retry: true,
    status: "scheduled",
  },
  timeline: ["initiated", "authorized", "timeout", "retry"],
};

const TimelineItem = ({ item, isLast }) => {
  const config = timelineConfig[item];

  if (!config) return null;

  return (
    <div className="relative flex gap-3 pb-5 last:pb-0">
      {!isLast && (
        <span className="absolute left-[5px] top-3 h-[calc(100%-4px)] w-px bg-slate-200" />
      )}

      <span
        className={`relative z-10 mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-white ${config.color}`}
      />

      <div className="min-w-0">
        <p className={`text-sm font-semibold ${config.titleClass}`}>
          {config.title}
        </p>

        {config.description && (
          <p className={`mt-0.5 text-xs leading-5 ${config.textClass}`}>
            {config.description}
          </p>
        )}

        {config.time && (
          <p className="mt-0.5 text-[10px] text-slate-400">{config.time}</p>
        )}
      </div>
    </div>
  );
};

const PaymentLogModelbox = ({
  isOpen,
  log,
  onClose,
  onRetry,
  onReportIssue,
}) => {
  const [copied, setCopied] = useState(false);

  const selectedLog = useMemo(() => log || defaultLog, [log]);

  const formattedPayload = useMemo(() => {
    try {
      return JSON.stringify(selectedLog.payload, null, 2);
    } catch {
      return "{}";
    }
  }, [selectedLog]);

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
    setCopied(false);
  }, [selectedLog?.logId]);

  if (!isOpen || typeof document === "undefined") return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedPayload);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch (error) {
      console.error("Copy failed", error);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* overlay */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close log details"
        className="absolute inset-0 bg-slate-950/15 backdrop-blur-[1px]"
      />

      {/* drawer */}
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-[370px] flex-col border-l border-slate-200 bg-[#F8F9FE] shadow-[-16px_0_40px_rgba(15,23,42,0.14)]">
        {/* header */}
        <div className="flex items-start justify-between border-b border-slate-200 px-4 py-4">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-indigo-600">
              Selected Log
            </p>
            <h2 className="mt-1 text-[18px] font-bold text-slate-900">
              {selectedLog.logId}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100"
            aria-label="Close drawer"
          >
            <X size={18} />
          </button>
        </div>

        {/* body */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {/* metadata */}
          <section>
            <h3 className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-slate-600">
              Metadata
            </h3>

            <div className="space-y-2.5">
              <div className={metadataBoxClass}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500">Trace ID</span>
                  <span className="font-semibold text-slate-700">
                    {selectedLog.traceId}
                  </span>
                </div>
              </div>

              <div className={metadataBoxClass}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500">Request ID</span>
                  <span className="font-semibold text-slate-700">
                    {selectedLog.requestId}
                  </span>
                </div>
              </div>

              <div className={metadataBoxClass}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500">Endpoint</span>
                  <span className="font-semibold text-indigo-600">
                    {selectedLog.endpoint}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* lifecycle */}
          <section className="mt-6">
            <h3 className="mb-4 text-[13px] font-bold uppercase tracking-[0.08em] text-slate-600">
              Transaction Lifecycle
            </h3>

            <div>
              {selectedLog.timeline?.map((item, index) => (
                <TimelineItem
                  key={`${item}-${index}`}
                  item={item}
                  isLast={index === selectedLog.timeline.length - 1}
                />
              ))}
            </div>
          </section>

          {/* raw payload */}
          <section className="mt-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-[13px] font-bold uppercase tracking-[0.08em] text-slate-600">
                Raw Payload
              </h3>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <Copy size={13} />
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl bg-[#111317] shadow-inner">
              <pre className="max-h-[280px] overflow-auto px-4 py-4 text-[11px] leading-5 text-amber-200">
                <code>{formattedPayload}</code>
              </pre>
            </div>
          </section>
        </div>

        {/* footer */}
        <div className="border-t border-slate-200 bg-white px-4 py-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onRetry?.(selectedLog)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              <RotateCcw size={15} />
              Retry Transaction
            </button>

            <button
              type="button"
              onClick={() => onReportIssue?.(selectedLog)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <ShieldAlert size={15} />
              Report Issue
            </button>
          </div>
        </div>
      </aside>
    </div>,
    document.body
  );
};

export default PaymentLogModelbox;