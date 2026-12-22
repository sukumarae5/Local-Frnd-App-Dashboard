import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  HardDrive,
  RotateCcw,
  Terminal,
  X,
} from "lucide-react";

const CircularMetric = ({ label, value }) => {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(100, Number(value) || 0));
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex min-h-[104px] flex-col items-center justify-center rounded-2xl bg-[#F4F5F8] px-4 py-3">
      <p className="text-[11px] font-medium text-slate-500">{label}</p>

      <div className="relative mt-2 h-[62px] w-[62px]">
        <svg
          viewBox="0 0 64 64"
          className="h-full w-full -rotate-90"
          aria-hidden="true"
        >
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="6"
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#4338CA"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[11px] font-bold text-slate-800">
            {progress}%
          </span>
        </div>
      </div>
    </div>
  );
};

const MetricRow = ({ label, value, valueClass = "text-slate-800" }) => (
  <div className="flex items-center justify-between gap-4 py-1.5">
    <span className="text-[11px] text-slate-500">{label}</span>
    <span className={`text-[11px] font-semibold ${valueClass}`}>{value}</span>
  </div>
);

const ServerModelbox = ({
  isOpen,
  node,
  onClose,
  onAccessSSH,
  onReboot,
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

  if (!isOpen || !node || typeof document === "undefined") {
    return null;
  }

  const cpuLoad = node.cpuLoad ?? node.cpu ?? 45;
  const memoryUsage = node.memoryUsage ?? node.memory ?? 60;
  const avgLatency = node.avgLatency ?? "18ms";
  const packetLoss = node.packetLoss ?? "0.02%";
  const activeSessions = node.activeSessions ?? "412";
  const storageDevice = node.storageDevice ?? "/dev/sda1";
  const storageUsedPercent = node.storageUsedPercent ?? node.disk ?? 82;
  const storageUsed = node.storageUsed ?? "164 GB";
  const storageTotal = node.storageTotal ?? "200 GB";

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close node details"
        className="absolute inset-0 cursor-default bg-slate-950/20 backdrop-blur-[2px]"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="node-details-title"
        className="absolute right-0 top-0 flex h-full w-full flex-col border-l border-slate-200 bg-white shadow-[-18px_0_45px_rgba(15,23,42,0.14)] sm:w-[360px]"
      >
        <header className="flex h-[62px] shrink-0 items-center justify-between border-b border-slate-200 px-4">
          <div className="min-w-0">
            <h2
              id="node-details-title"
              className="text-[13px] font-bold text-slate-900"
            >
              Node Details
            </h2>
            <p className="mt-0.5 truncate text-[11px] font-medium text-indigo-600">
              {node.name}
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

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 [scrollbar-width:thin]">
          <section className="grid grid-cols-2 gap-3">
            <CircularMetric label="CPU LOAD" value={cpuLoad} />
            <CircularMetric label="MEMORY" value={memoryUsage} />
          </section>

          <section className="mt-5">
            <h3 className="mb-2 text-[11px] font-bold text-slate-800">
              WebRTC Detailed Metrics
            </h3>

            <MetricRow label="Avg Latency" value={avgLatency} />
            <MetricRow
              label="Packet Loss"
              value={packetLoss}
              valueClass="text-emerald-600"
            />
            <MetricRow label="Active Sessions" value={activeSessions} />
          </section>

          <section className="mt-5">
            <div className="mb-3 flex items-center gap-2">
              <HardDrive size={14} className="text-slate-500" />
              <h3 className="text-[11px] font-bold text-slate-800">
                Storage Info
              </h3>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white px-3 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-semibold text-slate-800">
                  {storageDevice}
                </span>
                <span className="text-[11px] font-semibold text-slate-700">
                  {storageUsedPercent}% Used
                </span>
              </div>

              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-amber-400"
                  style={{ width: `${storageUsedPercent}%` }}
                />
              </div>

              <p className="mt-2 text-[8px] text-slate-400">
                {storageUsed} of {storageTotal} Used
              </p>
            </div>
          </section>

          <section className="mt-9 space-y-3">
            <button
              type="button"
              onClick={() => onAccessSSH?.(node)}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-indigo-600 bg-white text-[11px] font-semibold text-indigo-600 transition hover:bg-indigo-50"
            >
              <Terminal size={14} />
              Access SSH Terminal
            </button>

            <button
              type="button"
              onClick={() => onReboot?.(node)}
              className="flex h-9 w-full items-center justify-center gap-2 rounded-xl text-[11px] font-semibold text-red-600 transition hover:bg-red-50"
            >
              <RotateCcw size={14} />
              Reboot Instance
            </button>
          </section>
        </div>
      </aside>
    </div>,
    document.body
  );
};

export default ServerModelbox;