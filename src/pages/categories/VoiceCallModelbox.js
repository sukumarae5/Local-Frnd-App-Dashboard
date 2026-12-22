import React, { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  ChevronRight,
  Edit3,
  UserPlus,
  X,
} from "lucide-react";

const DEFAULT_RJS = [
  {
    id: 1,
    name: "RJ Sameer",
    level: "Gold Tier",
    rating: "4.9",
    photo:
      "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop&crop=faces",
  },
  {
    id: 2,
    name: "RJ Priya",
    level: "Diamond Tier",
    rating: "5.0",
    photo:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=faces",
  },
];

const VoiceCallModelbox = ({
  isOpen,
  category,
  onClose,
  onEditCategory,
  onAssignRjs,
  onViewAllRjs,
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

      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [isOpen, onClose]);

  const topRjs = useMemo(
    () => category?.topRjs || DEFAULT_RJS,
    [category]
  );

  if (
    !isOpen ||
    !category ||
    typeof document === "undefined"
  ) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* Background */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close category details"
        className="absolute inset-0 cursor-default bg-slate-950/30 backdrop-blur-[3px]"
      />

      {/* Right Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-details-title"
        className="
          absolute right-0 top-0
          flex h-full w-full flex-col
          border-l border-slate-200
          bg-white
          shadow-[-20px_0_48px_rgba(15,23,42,0.18)]
          sm:w-[295px]
        "
      >
        {/* Header */}
        <header className="flex h-[48px] shrink-0 items-center justify-between border-b border-slate-200 px-4">
          <h2
            id="category-details-title"
            className="text-[12px] font-semibold text-slate-800"
          >
            Category Details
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
            <X size={16} />
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {/* Category Hero */}
          <section className="relative overflow-hidden rounded-[11px]">
            <img
              src={
                category.banner ||
                "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700&h=320&fit=crop"
              }
              alt={category.name}
              className="h-[122px] w-full object-cover"
            />

            {/* Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

            {/* Featured */}
            <div className="absolute bottom-3 left-3">
              <span className="rounded bg-indigo-600 px-1.5 py-0.5 text-[6px] font-bold uppercase text-white">
                Featured Category
              </span>

              <h3 className="mt-1 text-[14px] font-bold text-white">
                {category.name}
              </h3>
            </div>
          </section>

          {/* Revenue + RJs */}
          <section className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-[10px] bg-[#EEF2FF] px-3 py-3">
              <p className="text-[7px] font-semibold uppercase tracking-wide text-slate-500">
                Total Revenue
              </p>

              <p className="mt-1 text-[13px] font-bold text-indigo-600">
                {category.revenue || "₹12.5L"}
              </p>
            </div>

            <div className="rounded-[10px] bg-[#EEF2FF] px-3 py-3">
              <p className="text-[7px] font-semibold uppercase tracking-wide text-slate-500">
                RJs Assigned
              </p>

              <p className="mt-1 text-[13px] font-bold text-slate-800">
                {category.assigned}
              </p>
            </div>
          </section>

          {/* Configuration */}
          <section className="mt-4">
            <h4 className="border-b border-slate-200 pb-2 text-[9px] font-semibold text-slate-700">
              Configuration
            </h4>

            <div className="mt-2.5 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[8px] text-slate-500">
                  Default Price
                </span>

                <span className="text-right text-[8px] font-semibold text-slate-800">
                  {category.pricing}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[8px] text-slate-500">
                  Min Call Duration
                </span>

                <span className="text-right text-[8px] font-semibold text-slate-800">
                  {category.minDuration || "3 mins"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[8px] text-slate-500">
                  Parent Category
                </span>

                <span className="text-right text-[8px] font-semibold text-slate-800">
                  {category.parentCategory ||
                    "Social & Personal"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[8px] text-slate-500">
                  Visibility Status
                </span>

                <span
                  className={`text-right text-[8px] font-semibold ${
                    category.visibility === "Hidden"
                      ? "text-red-500"
                      : "text-emerald-600"
                  }`}
                >
                  {category.visibility ||
                    "Public (Always)"}
                </span>
              </div>
            </div>
          </section>

          {/* Top Performing RJs */}
          <section className="mt-5">
            <div className="flex items-center justify-between">
              <h4 className="text-[9px] font-semibold text-slate-700">
                Top Performing RJs
              </h4>

              <button
                type="button"
                onClick={() =>
                  onViewAllRjs?.(category)
                }
                className="text-[7px] font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View All
              </button>
            </div>

            <div className="mt-2.5 space-y-2">
              {topRjs.map((rj) => (
                <button
                  key={rj.id}
                  type="button"
                  className="
                    flex w-full items-center justify-between
                    rounded-[10px] border border-slate-100
                    bg-white px-2.5 py-2
                    text-left transition
                    hover:border-indigo-100
                    hover:bg-indigo-50/30
                  "
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <img
                      src={rj.photo}
                      alt={rj.name}
                      className="h-8 w-8 shrink-0 rounded-full object-cover"
                    />

                    <div className="min-w-0">
                      <p className="truncate text-[8px] font-semibold text-slate-800">
                        {rj.name}
                      </p>

                      <p className="mt-0.5 truncate text-[6px] text-slate-400">
                        {rj.level} • {rj.rating} Rating
                      </p>
                    </div>
                  </div>

                  <ChevronRight
                    size={13}
                    className="shrink-0 text-slate-400"
                  />
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Bottom Action */}
        <footer className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                onEditCategory?.(category)
              }
              className="
                flex h-9 items-center justify-center gap-1.5
                rounded-[9px]
                border border-indigo-400
                bg-white
                text-[8px] font-semibold text-indigo-600
                transition
                hover:bg-indigo-50
              "
            >
              <Edit3 size={11} />

              Edit Category
            </button>

            <button
              type="button"
              onClick={() =>
                onAssignRjs?.(category)
              }
              className="
                flex h-9 items-center justify-center gap-1.5
                rounded-[9px]
                bg-indigo-600
                text-[8px] font-semibold text-white
                shadow-md shadow-indigo-200
                transition
                hover:bg-indigo-700
              "
            >
              <UserPlus size={11} />

              Assign RJs
            </button>
          </div>
        </footer>
      </aside>
    </div>,
    document.body
  );
};

export default VoiceCallModelbox;