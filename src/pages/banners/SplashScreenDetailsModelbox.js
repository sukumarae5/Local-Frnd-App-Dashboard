import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { Check, MoreVertical, Pencil, X } from "lucide-react";

const defaultTimeline = [
  {
    title: "Published Live",
    date: "Aug 12, 2024 • 10:24 AM",
    tone: "primary",
  },
  {
    title: "Assets Uploaded",
    date: "Aug 11, 2024 • 04:15 PM",
    tone: "muted",
  },
  {
    title: "Draft Created",
    date: "Aug 11, 2024 • 09:00 AM",
    tone: "muted",
  },
];

const DetailCard = ({ label, value }) => (
  <div className="min-h-[58px] rounded-xl bg-[#EAF1FF] px-3 py-2.5">
    <p className="text-[8px] font-semibold uppercase tracking-[0.04em] text-slate-500">
      {label}
    </p>
    <p className="mt-1 text-[12px] font-medium text-slate-800">{value}</p>
  </div>
);

const PreviewFallback = ({ screen }) => (
  <div
    className={`relative h-[120px] overflow-hidden bg-gradient-to-br ${
      screen.thumb || "from-indigo-700 via-violet-600 to-fuchsia-500"
    }`}
  >
    <div className="absolute -left-8 -top-10 h-28 w-28 rounded-full bg-white/20 blur-2xl" />
    <div className="absolute right-1 top-1 h-24 w-24 rounded-full bg-indigo-200/40 blur-2xl" />
    <div className="absolute bottom-0 left-1/3 h-20 w-24 rounded-full bg-fuchsia-200/30 blur-2xl" />
  </div>
);

const SplashScreenDetailsModelbox = ({
  isOpen,
  screen,
  onClose,
  onEdit,
  onMore,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose?.();
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !screen || typeof document === "undefined") return null;

  const timeline = screen.timeline || defaultTimeline;

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      <button
        type="button"
        aria-label="Close screen details"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-slate-900/25 backdrop-blur-[2px]"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="screen-details-title"
        className="absolute right-0 top-0 flex h-full w-full flex-col border-l border-slate-200 bg-white shadow-[-18px_0_45px_rgba(15,23,42,0.14)] sm:w-[390px]"
      >
        <header className="flex h-[34px] shrink-0 items-center justify-between border-b border-slate-200 px-4">
          <h2
            id="screen-details-title"
            className="text-[11px] font-medium text-slate-700"
          >
            Screen Details
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"
          >
            <X size={16} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
          {screen.previewImage ? (
            <div className="h-[120px] overflow-hidden bg-slate-100">
              <img
                src={screen.previewImage}
                alt={`${screen.name} preview`}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <PreviewFallback screen={screen} />
          )}

          <div className="px-4 pb-5 pt-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[12px] font-semibold text-slate-800">
                {screen.name} ({screen.id})
              </h3>

              <span
                className={`rounded-full px-2 py-0.5 text-[7px] font-bold ${
                  screen.status === "Active"
                    ? "bg-emerald-50 text-emerald-600"
                    : screen.status === "Scheduled"
                    ? "bg-amber-50 text-amber-600"
                    : "bg-rose-50 text-rose-500"
                }`}
              >
                {(screen.status || "Active").toUpperCase()}
              </span>
            </div>

            <section className="mt-4 grid grid-cols-2 gap-2.5">
              <DetailCard
                label="Resolution"
                value={screen.resolution || "1080 × 1920 px"}
              />
              <DetailCard
                label="Duration"
                value={screen.duration || "3.0 Seconds"}
              />
              <DetailCard label="Size" value={screen.size || "1.2 MB"} />
              <DetailCard
                label="Format"
                value={screen.format || "SVG / WebGL"}
              />
            </section>

            <section className="mt-5">
              <h4 className="text-[11px] font-medium text-slate-700">
                Activity Timeline
              </h4>

              <div className="mt-4">
                {timeline.map((item, index) => {
                  const isLast = index === timeline.length - 1;
                  const isPrimary = item.tone === "primary";

                  return (
                    <div
                      key={`${item.title}-${index}`}
                      className="relative flex gap-3 pb-5 last:pb-0"
                    >
                      {!isLast && (
                        <span className="absolute left-[4px] top-3 h-[calc(100%-2px)] w-px bg-slate-200" />
                      )}

                      <span
                        className={`relative z-10 mt-1 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-white ${
                          isPrimary ? "bg-indigo-600" : "bg-slate-200"
                        }`}
                      />

                      <div>
                        <p className="text-[11px] font-medium text-slate-700">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[9px] text-slate-500">
                          {item.date}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {screen.status === "Active" && (
              <div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <Check size={12} />
                </span>
                <p className="text-[10px] font-medium text-emerald-700">
                  This splash screen is currently live.
                </p>
              </div>
            )}
          </div>
        </div>

        <footer className="grid shrink-0 grid-cols-[1fr_38px] gap-2.5 border-t border-slate-200 bg-white px-4 py-4">
          <button
            type="button"
            onClick={() => onEdit?.(screen)}
            className="flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 text-[12px] font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Pencil size={13} />
            Edit Screen
          </button>

          <button
            type="button"
            onClick={() => onMore?.(screen)}
            aria-label="More screen actions"
            className="flex h-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50"
          >
            <MoreVertical size={16} />
          </button>
        </footer>
      </aside>
    </div>,
    document.body
  );
};

export default SplashScreenDetailsModelbox;