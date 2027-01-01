import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  Clock3,
  Info,
  Pencil,
  X,
} from "lucide-react";

const defaultAuditLog = [
  {
    title: "Published",
    date: "Oct 12, 2023 • 09:15 AM",
    note: "Automated system publish after successful scheduling.",
    tone: "success",
  },
  {
    title: "Scheduled",
    date: "Oct 10, 2023 • 04:30 PM",
    note: "Scheduled by Sarah Jenkins",
    tone: "primary",
  },
  {
    title: "Creative Updated",
    date: "Oct 09, 2023 • 11:20 AM",
    tone: "muted",
  },
  {
    title: "Banner Created",
    date: "Oct 08, 2023 • 02:45 PM",
    tone: "muted",
  },
];

const auditTone = {
  success: {
    dot: "bg-emerald-500",
    title: "text-slate-800",
    icon: CheckCircle2,
  },
  primary: {
    dot: "bg-indigo-600",
    title: "text-slate-800",
    icon: Clock3,
  },
  muted: {
    dot: "bg-slate-200",
    title: "text-slate-400",
    icon: Clock3,
  },
};

const DetailItem = ({ label, children }) => (
  <div className="min-w-0">
    <p className="text-[9px] font-medium text-slate-500">{label}</p>
    <div className="mt-1 break-words text-[12px] font-medium leading-[18px] text-slate-800">
      {children}
    </div>
  </div>
);

const CreativeFallback = ({ banner }) => (
  <div className="relative overflow-hidden rounded-[14px] border border-slate-200 bg-[#f8fafc] p-2 shadow-sm">
    <div className="rounded-[10px] border border-slate-200 bg-white p-2">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
          <span className="text-[7px] font-semibold text-slate-600">
            LokalFrnd
          </span>
        </div>
        <div className="h-2 w-12 rounded-full bg-slate-100" />
      </div>

      <div className="relative h-[105px] overflow-hidden rounded-[9px] bg-gradient-to-r from-[#5945f5] via-[#6348ec] to-[#ff7a39]">
        <div className="absolute -right-4 -top-6 h-24 w-24 rounded-full bg-yellow-300/40 blur-sm" />
        <div className="absolute -bottom-9 right-9 h-24 w-24 rounded-full bg-cyan-300/30 blur-sm" />

        <div className="relative z-10 flex h-full flex-col justify-center px-5 text-white">
          <p className="text-[8px] font-semibold">LokalFrnd</p>
          <p className="mt-1 text-xl font-black italic leading-5">
            WELCOME
          </p>
          <p className="text-[19px] font-black italic leading-5 text-yellow-300">
            BONUS!
          </p>
          <p className="mt-1 text-[7px] text-white/90">
            Join the fun &amp; get a special gift!
          </p>
          <button
            type="button"
            className="mt-2 w-fit rounded-full bg-orange-500 px-3 py-1 text-[7px] font-bold"
          >
            CLAIM NOW!
          </button>
        </div>
      </div>

      <div className="mt-2 space-y-1.5">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex items-center gap-2 rounded-md bg-slate-50 px-2 py-1"
          >
            <div className="h-4 w-4 rounded-full bg-slate-200" />
            <div className="h-1.5 flex-1 rounded-full bg-slate-200" />
            <div className="h-1.5 w-8 rounded-full bg-slate-100" />
          </div>
        ))}
      </div>
    </div>

    <span className="sr-only">{banner?.name} creative preview</span>
  </div>
);

const BannerDetailsModelbox = ({
  isOpen,
  banner,
  onClose,
  onArchive,
  onEdit,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose?.();
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !banner || typeof document === "undefined") return null;

  const auditLog = banner.auditLog || defaultAuditLog;

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      <button
        type="button"
        aria-label="Close banner details"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-slate-900/35 backdrop-blur-[3px]"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="banner-details-title"
        className="absolute right-0 top-0 flex h-full w-full flex-col bg-white shadow-[-18px_0_45px_rgba(15,23,42,0.18)] sm:w-[390px]"
      >
        <header className="flex h-[60px] shrink-0 items-center justify-between border-b border-slate-200 px-4">
          <div>
            <h2
              id="banner-details-title"
              className="text-[17px] font-bold leading-5 text-slate-900"
            >
              Banner Details
            </h2>
            <p className="mt-0.5 text-[9px] font-medium text-slate-500">
              Internal ID: {banner.id}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 [scrollbar-width:thin]">
          <section>
            <p className="mb-3 text-[8px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              Banner Creative
            </p>

            {banner.creativeImage ? (
              <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-sm">
                <img
                  src={banner.creativeImage}
                  alt={`${banner.name} banner creative`}
                  className="h-auto w-full object-cover"
                />
              </div>
            ) : (
              <CreativeFallback banner={banner} />
            )}

            <div className="mt-3 flex gap-3 rounded-[12px] bg-[#EEF3FF] px-3 py-3">
              <Info
                size={16}
                className="mt-0.5 shrink-0 text-indigo-600"
              />
              <p className="text-[10px] font-medium leading-[15px] text-slate-700">
                Banner dimensions: 1080 × 608px (Aspect Ratio 16:9).
                <br />
                Optimized for high-density displays.
              </p>
            </div>
          </section>

          <section className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4">
            <DetailItem label="Campaign Name">
              {banner.campaignName || banner.name}
            </DetailItem>

            <DetailItem label="Banner Category">
              {banner.category || "Promotional"}
            </DetailItem>

            <DetailItem label="Redirect Action">
              <button
                type="button"
                className="text-left text-indigo-600 underline decoration-indigo-300 underline-offset-2"
              >
                {banner.redirectAction || "lokalfrnd://app/wallet/bonus"}
              </button>
            </DetailItem>

            <DetailItem label="Audience Targeting">
              {banner.audience || "New Users (Registered < 7 days)"}
            </DetailItem>
          </section>

          <section className="mt-5 rounded-[18px] bg-[#EEF3FF] px-4 py-4">
            <p className="text-[11px] font-medium text-slate-700">
              Lifetime Performance
            </p>

            <div className="mt-4 grid grid-cols-3 text-center">
              <div>
                <p className="text-[8px] uppercase text-slate-500">Views</p>
                <p className="mt-1 text-[12px] font-semibold text-slate-800">
                  {banner.views || "1.2M"}
                </p>
              </div>

              <div>
                <p className="text-[8px] uppercase text-slate-500">Clicks</p>
                <p className="mt-1 text-[12px] font-semibold text-slate-800">
                  {banner.clicks || "153K"}
                </p>
              </div>

              <div>
                <p className="text-[8px] uppercase text-slate-500">CTR</p>
                <p className="mt-1 text-[12px] font-semibold text-indigo-600">
                  {banner.ctr || "12.8%"}
                </p>
              </div>
            </div>
          </section>

          <section className="mt-5 pb-3">
            <h3 className="mb-4 text-[12px] font-medium text-slate-800">
              Audit Log &amp; History
            </h3>

            <div className="relative">
              {auditLog.map((item, index) => {
                const tone = auditTone[item.tone] || auditTone.muted;
                const Icon = tone.icon;
                const isLast = index === auditLog.length - 1;

                return (
                  <div
                    key={`${item.title}-${index}`}
                    className="relative flex gap-3 pb-5 last:pb-0"
                  >
                    {!isLast && (
                      <span className="absolute left-[6px] top-4 h-[calc(100%-3px)] w-px bg-slate-200" />
                    )}

                    <span
                      className={`relative z-10 mt-0.5 flex h-[13px] w-[13px] shrink-0 items-center justify-center rounded-full ${tone.dot}`}
                    >
                      {item.tone === "success" && (
                        <Icon size={9} className="text-white" />
                      )}
                    </span>

                    <div className="min-w-0">
                      <p className={`text-[11px] font-medium ${tone.title}`}>
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[9px] text-slate-500">
                        {item.date}
                      </p>

                      {item.note && (
                        <p
                          className={`mt-1 text-[9px] italic leading-[14px] ${
                            item.tone === "muted"
                              ? "text-slate-400"
                              : "text-indigo-600"
                          }`}
                        >
                          {item.note}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <footer className="grid shrink-0 grid-cols-2 gap-3 border-t border-slate-200 bg-white px-4 py-4">
          <button data-manage
            type="button"
            onClick={() => onArchive?.(banner)}
            className="h-10 rounded-xl border border-slate-300 bg-white text-[12px] font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Archive
          </button>

          <button data-manage
            type="button"
            onClick={() => onEdit?.(banner)}
            className="flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 text-[12px] font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Pencil size={13} />
            Edit Banner
          </button>
        </footer>
      </aside>
    </div>,
    document.body
  );
};

export default BannerDetailsModelbox;