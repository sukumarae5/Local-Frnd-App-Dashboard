import React, { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Phone,
  Star,
  X,
} from "lucide-react";

const defaultPerformance = [
  { label: "Day 1", value: 35 },
  { label: "Day 2", value: 48 },
  { label: "Day 3", value: 44 },
  { label: "Day 4", value: 61 },
  { label: "Day 5", value: 72 },
  { label: "Day 6", value: 84 },
];

const RjReportsModelbox = ({
  isOpen,
  rj,
  onClose,
  onQuickPayout,
  onSuspend,
}) => {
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

  const performance = useMemo(
    () => rj?.performance || defaultPerformance,
    [rj]
  );

  if (!isOpen || !rj || typeof document === "undefined") {
    return null;
  }

  const maxPerformance = Math.max(
    ...performance.map((item) => item.value),
    1
  );

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* Background Overlay */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close RJ details"
        className="absolute inset-0 cursor-default bg-slate-950/20 backdrop-blur-[3px]"
      />

      {/* Right Side Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="rj-details-title"
        className="
          absolute right-0 top-0
          flex h-full w-full flex-col
          border-l border-slate-200
          bg-white
          shadow-[-20px_0_45px_rgba(15,23,42,0.16)]
          sm:w-[390px]
        "
      >
        {/* Header */}
        <header className="flex h-[42px] shrink-0 items-center justify-between border-b border-slate-200 px-4">
          <h2
            id="rj-details-title"
            className="text-[12px] font-medium text-slate-700"
          >
            RJ Detailed Profile
          </h2>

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

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {/* Profile */}
          <section className="flex flex-col items-center">
            <div className="overflow-hidden rounded-[13px] border-4 border-slate-100 shadow-sm">
              <img
                src={rj.photo}
                alt={rj.name}
                className="h-[92px] w-[92px] object-cover"
              />
            </div>

            <h3 className="mt-3 text-[13px] font-semibold text-slate-900">
              {rj.name}
            </h3>

            <p className="mt-0.5 text-[11px] font-semibold text-indigo-600">
              {rj.id}
            </p>

            <span
              className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[8px] font-semibold ${
                rj.status === "Online"
                  ? "bg-emerald-50 text-emerald-600"
                  : rj.status === "Busy"
                  ? "bg-red-50 text-red-500"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {rj.status}
            </span>
          </section>

          {/* Rating and Calls */}
          <section className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#EEF2FF] px-4 py-3">
              <p className="text-[8px] font-semibold uppercase tracking-wide text-slate-500">
                Rating
              </p>

              <div className="mt-1 flex items-center gap-1">
                <span className="text-[14px] font-bold text-slate-800">
                  {rj.rating}
                </span>

                <Star
                  size={14}
                  className="fill-amber-400 text-amber-400"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#EEF2FF] px-4 py-3">
              <p className="text-[8px] font-semibold uppercase tracking-wide text-slate-500">
                Calls
              </p>

              <div className="mt-1 flex items-center gap-2">
                <span className="text-[14px] font-bold text-slate-800">
                  {rj.calls}
                </span>

                <Phone
                  size={13}
                  className="text-indigo-600"
                />
              </div>
            </div>
          </section>

          {/* Performance Trend */}
          <section className="mt-5">
            <h4 className="text-[11px] font-medium text-slate-700">
              Performance Trend
            </h4>

            <div className="mt-3 border-t border-slate-200 pt-3">
              <div className="flex h-[92px] items-end gap-1.5">
                {performance.map((item, index) => {
                  const height =
                    Math.max(
                      18,
                      (item.value / maxPerformance) * 100
                    );

                  const isLast =
                    index === performance.length - 1;

                  return (
                    <div
                      key={`${item.label}-${index}`}
                      className="flex h-full flex-1 items-end"
                      title={`${item.label}: ${item.value}`}
                    >
                      <div
                        className={`w-full rounded-t-[2px] ${
                          isLast
                            ? "bg-indigo-600"
                            : "bg-indigo-200"
                        }`}
                        style={{
                          height: `${height}%`,
                        }}
                      />
                    </div>
                  );
                })}
              </div>

              <p className="mt-2 text-center text-[6px] text-slate-400">
                Revenue growth over the last 7 days (
                {rj.revenueGrowth || "+24.8%"})
              </p>
            </div>
          </section>

          {/* Extra RJ Information */}
          <section className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-3">
              <p className="text-[7px] uppercase tracking-wide text-slate-400">
                Daily Avg
              </p>

              <p className="mt-1 text-[11px] font-semibold text-slate-700">
                {rj.hours}
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-3">
              <p className="text-[7px] uppercase tracking-wide text-slate-400">
                Earnings
              </p>

              <p className="mt-1 text-[11px] font-semibold text-slate-700">
                {rj.earnings}
              </p>
            </div>
          </section>

          <section className="mt-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-3">
            <p className="text-[7px] uppercase tracking-wide text-slate-400">
              Languages
            </p>

            <p className="mt-1 text-[10px] font-medium text-slate-700">
              {rj.languages}
            </p>
          </section>

          <section className="mt-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-3">
            <p className="text-[7px] uppercase tracking-wide text-slate-400">
              Categories
            </p>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {rj.categories?.map((category) => (
                <span
                  key={category}
                  className="rounded-md bg-indigo-50 px-2 py-1 text-[8px] font-medium text-indigo-600"
                >
                  {category}
                </span>
              ))}
            </div>
          </section>

          {/* Actions */}
          <section className="mt-6 space-y-2">
            <button
              type="button"
              onClick={() => onQuickPayout?.(rj)}
              className="
                h-10 w-full rounded-xl
                bg-indigo-600
                text-[11px] font-semibold text-white
                shadow-md shadow-indigo-200
                transition hover:bg-indigo-700
              "
            >
              Quick Payout
            </button>

            <button
              type="button"
              onClick={() => onSuspend?.(rj)}
              className="
                h-10 w-full rounded-xl
                border border-slate-300
                bg-white
                text-[10px] font-semibold text-slate-600
                transition hover:bg-slate-50
              "
            >
              Suspend RJ
            </button>
          </section>
        </div>
      </aside>
    </div>,
    document.body
  );
};

export default RjReportsModelbox;