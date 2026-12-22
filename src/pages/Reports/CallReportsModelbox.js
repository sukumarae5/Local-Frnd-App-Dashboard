import React, { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  FileText,
  PlayCircle,
  Settings,
  Star,
  X,
} from "lucide-react";

const DEFAULT_TIMELINE = [
  {
    id: 1,
    title: "Call Connected",
    time: "10:42 AM",
    description: "Connection established successfully",
    status: "complete",
  },
  {
    id: 2,
    title: "Session Started",
    time: "10:42 AM",
    description: "HD communication channel activated",
    status: "complete",
  },
  {
    id: 3,
    title: "Payment Captured",
    time: "11:06 AM",
    description: "Session billing processed successfully",
    status: "complete",
  },
  {
    id: 4,
    title: "Call Completed",
    time: "11:07 AM",
    description: "Session closed normally",
    status: "complete",
  },
];

const Participant = ({
  photo,
  name,
  role,
}) => {
  return (
    <div className="flex items-center justify-between rounded-[12px] bg-[#EEF2FF] px-3 py-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <img
          src={photo}
          alt={name}
          className="h-9 w-9 shrink-0 rounded-full object-cover"
        />

        <div className="min-w-0">
          <p className="truncate text-[10px] font-semibold text-slate-800">
            {name}
          </p>

          <p className="mt-0.5 truncate text-[8px] text-slate-500">
            {role}
          </p>
        </div>
      </div>

      <button
        type="button"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-indigo-600 transition hover:bg-indigo-100"
        aria-label={`${name} settings`}
      >
        <Settings size={13} />
      </button>
    </div>
  );
};

const MetricCard = ({
  label,
  children,
}) => {
  return (
    <div className="min-h-[52px] rounded-[13px] border border-slate-200 bg-white px-3 py-2.5">
      <p className="text-[8px] font-medium text-slate-500">
        {label}
      </p>

      <div className="mt-1 text-[10px] font-semibold text-slate-800">
        {children}
      </div>
    </div>
  );
};

const CallReportsModelbox = ({
  isOpen,
  call,
  onClose,
  onViewRecording,
  onBillingDetails,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const oldOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.body.style.overflow =
        oldOverflow;

      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [isOpen, onClose]);

  const timeline = useMemo(
    () =>
      call?.timeline ||
      DEFAULT_TIMELINE,
    [call]
  );

  if (
    !isOpen ||
    !call ||
    typeof document === "undefined"
  ) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* Background overlay */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close call details"
        className="absolute inset-0 cursor-default bg-slate-950/20 backdrop-blur-[3px]"
      />

      {/* Right side drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="call-details-title"
        className="
          absolute right-0 top-0
          flex h-full w-full flex-col
          border-l border-slate-200
          bg-white
          shadow-[-20px_0_48px_rgba(15,23,42,0.16)]
          sm:w-[390px]
        "
      >
        {/* Header */}
        <header className="flex h-[62px] shrink-0 items-center justify-between border-b border-slate-200 px-4">
          <div>
            <h2
              id="call-details-title"
              className="text-[11px] font-medium text-slate-700"
            >
              Call ID {call.callId}
            </h2>

            <p className="mt-1 text-[9px] text-slate-500">
              Session Details &amp; Quality Metrics
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"
          >
            <X size={17} />
          </button>
        </header>

        {/* Scrollable body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {/* Participants */}
          <section>
            <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-500">
              Participants
            </p>

            <div className="space-y-2.5">
              <Participant
                photo={call.userPhoto}
                name={call.user}
                role={
                  call.userRole ||
                  "User (Premium)"
                }
              />

              <Participant
                photo={call.rjPhoto}
                name={call.rj}
                role={
                  call.rjRole ||
                  "RJ (Level 5)"
                }
              />
            </div>
          </section>

          {/* Metrics */}
          <section className="mt-5 grid grid-cols-2 gap-2.5">
            <MetricCard label="Duration">
              {call.duration}
            </MetricCard>

            <MetricCard label="Revenue">
              {call.revenue}
            </MetricCard>

            <MetricCard label="Rating">
              <div className="flex items-center gap-1">
                <span>
                  {call.rating || "4.9"}
                </span>

                <Star
                  size={11}
                  className="fill-amber-400 text-amber-400"
                />
              </div>
            </MetricCard>

            <MetricCard label="Quality">
              <span className="text-indigo-600">
                {call.quality ||
                  "Ultra HD"}
              </span>
            </MetricCard>
          </section>

          {/* Session timeline */}
          <section className="mt-5">
            <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-500">
              Session Timeline
            </p>

            <div>
              {timeline.map(
                (
                  item,
                  index
                ) => {
                  const isLast =
                    index ===
                    timeline.length -
                      1;

                  return (
                    <div
                      key={
                        item.id
                      }
                      className="relative flex gap-3 pb-4 last:pb-0"
                    >
                      {!isLast && (
                        <span className="absolute left-[4px] top-3 h-[calc(100%-2px)] w-px bg-slate-200" />
                      )}

                      <span className="relative z-10 mt-1 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-white bg-indigo-600 shadow-sm" />

                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-[9px] font-semibold text-slate-700">
                            {
                              item.title
                            }
                          </p>

                          <span className="text-[7px] text-slate-400">
                            {
                              item.time
                            }
                          </span>
                        </div>

                        {item.description && (
                          <p className="mt-0.5 text-[7px] leading-3 text-slate-400">
                            {
                              item.description
                            }
                          </p>
                        )}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </section>

          {/* Additional quality */}
          <section className="mt-5 rounded-xl bg-[#F7F8FC] px-3 py-3">
            <p className="text-[9px] font-semibold text-slate-700">
              Connection Quality
            </p>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <div>
                <p className="text-[7px] text-slate-400">
                  Latency
                </p>

                <p className="mt-1 text-[9px] font-semibold text-emerald-600">
                  {call.latency ||
                    "18ms"}
                </p>
              </div>

              <div>
                <p className="text-[7px] text-slate-400">
                  Packet Loss
                </p>

                <p className="mt-1 text-[9px] font-semibold text-emerald-600">
                  {call.packetLoss ||
                    "0.02%"}
                </p>
              </div>

              <div>
                <p className="text-[7px] text-slate-400">
                  Network
                </p>

                <p className="mt-1 text-[9px] font-semibold text-indigo-600">
                  {call.network ||
                    "5G"}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Bottom buttons */}
        <footer className="shrink-0 border-t border-slate-200 bg-[#F1F4FF] px-4 py-3">
          <button
            type="button"
            onClick={() =>
              onViewRecording?.(
                call
              )
            }
            className="
              flex h-10 w-full
              items-center justify-center gap-2
              rounded-xl bg-indigo-600
              text-[10px] font-semibold text-white
              shadow-md shadow-indigo-200
              transition hover:bg-indigo-700
            "
          >
            <PlayCircle size={15} />

            View Call Recording
          </button>

          <button
            type="button"
            onClick={() =>
              onBillingDetails?.(
                call
              )
            }
            className="
              mt-2 flex h-10 w-full
              items-center justify-center gap-2
              rounded-xl border border-slate-200
              bg-white
              text-[10px] font-medium text-slate-600
              transition hover:bg-slate-50
            "
          >
            <FileText size={14} />

            Billing Details
          </button>
        </footer>
      </aside>
    </div>,
    document.body
  );
};

export default CallReportsModelbox;