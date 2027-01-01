import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  BadgeCheck,
  CreditCard,
  Fingerprint,
  IdCard,
  Landmark,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Smartphone,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const defaultEarningTrend = [
  { value: 5 },
  { value: 6 },
  { value: 4 },
  { value: 3 },
  { value: 7 },
  { value: 15 },
  { value: 10 },
  { value: 3 },
  { value: 4 },
  { value: 14 },
  { value: 25 },
  { value: 23 },
  { value: 11 },
];

const kycItems = [
  {
    key: "aadhaar",
    label: "AADHAAR",
    icon: IdCard,
  },
  {
    key: "pan",
    label: "PAN",
    icon: CreditCard,
  },
  {
    key: "biometric",
    label: "BIOMETRIC",
    icon: Fingerprint,
  },
  {
    key: "bank",
    label: "BANK",
    icon: Landmark,
  },
  {
    key: "email",
    label: "EMAIL",
    icon: Mail,
  },
  {
    key: "mobile",
    label: "MOBILE",
    icon: Smartphone,
  },
];

const SectionHeader = ({ title, action }) => {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-600">
        {title}
      </h3>

      {action}
    </div>
  );
};

const ProfileAvatar = ({ rj }) => {
  const initials =
    rj.avatar ||
    rj.name
      ?.split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase();

  if (rj.avatarUrl) {
    return (
      <img
        src={rj.avatarUrl}
        alt={rj.name}
        className="h-12 w-12 rounded-xl border-2 border-white object-cover shadow-md"
      />
    );
  }

  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-white bg-indigo-100 text-sm font-bold text-indigo-700 shadow-md">
      {initials}
    </div>
  );
};

const KycCard = ({ icon: Icon, label, verified = true }) => {
  return (
    <div
      className={`flex min-h-[54px] flex-col items-center justify-center rounded-2xl px-2 py-2.5 ${
        verified
          ? "bg-emerald-50 text-emerald-600"
          : "bg-rose-50 text-rose-500"
      }`}
    >
      <Icon className="h-[18px] w-[18px]" strokeWidth={2} />

      <span className="mt-1 text-[8px] font-bold uppercase tracking-wide">
        {label}
      </span>
    </div>
  );
};

const PerformanceCard = ({
  label,
  value,
  valueClassName = "text-slate-900",
}) => {
  return (
    <div className="min-h-[58px] rounded-2xl bg-[#e8efff] px-3 py-2.5">
      <p className="text-[9px] font-medium text-slate-500">{label}</p>

      <p
        className={`mt-1 text-[15px] font-bold leading-none ${valueClassName}`}
      >
        {value}
      </p>
    </div>
  );
};

const RJVerifiedModal = ({
  isOpen,
  rj,
  onClose,
  onSendMessage,
  onCall,
  onViewLedger,
}) => {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousBodyOverflow = document.body.style.overflow;

    const handleEscapeKey = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscapeKey);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", handleEscapeKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !rj || typeof document === "undefined") {
    return null;
  }

  const totalCalls = rj.totalCalls || "12,482";
  const acceptanceRate = rj.acceptanceRate || "96.4%";
  const responseTime = rj.responseTime || "12s";
  const weekEarnings = rj.weekEarnings || "₹22,150";
  const earningTrend = rj.earningTrend || defaultEarningTrend;

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* Dark background overlay */}
      <button
        type="button"
        aria-label="Close RJ profile modal"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-slate-950/35 backdrop-blur-[1px]"
      />

      {/* Right side modal */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="rj-profile-modal-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-[330px] flex-col overflow-hidden bg-white shadow-2xl"
      >
        {/* Modal header */}
        <header className="flex min-h-[74px] shrink-0 items-center bg-gradient-to-r from-indigo-700 to-indigo-500 px-4">
          <div className="relative shrink-0">
            <ProfileAvatar rj={rj} />

            {rj.online && (
              <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
            )}
          </div>

          <div className="ml-3 min-w-0 flex-1">
            <h2
              id="rj-profile-modal-title"
              className="truncate text-sm font-bold text-white"
            >
              {rj.name}
            </h2>

            <div className="mt-1 flex items-center gap-1.5">
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[8px] font-semibold text-white">
                {rj.rjId}
              </span>

              {rj.verified && (
                <BadgeCheck className="h-3.5 w-3.5 fill-white text-indigo-500" />
              )}

              <Sparkles className="h-3 w-3 fill-amber-300 text-amber-300" />
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition hover:bg-white/15"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Scrollable modal content */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {/* KYC compliance */}
          <section>
            <SectionHeader title="KYC Compliance" />

            <div className="grid grid-cols-3 gap-2">
              {kycItems.map(({ key, label, icon }) => (
                <KycCard
                  key={key}
                  label={label}
                  icon={icon}
                  verified={rj.kyc?.[key] ?? true}
                />
              ))}
            </div>
          </section>

          {/* Performance insights */}
          <section className="mt-5">
            <SectionHeader title="Performance Insights" />

            <div className="grid grid-cols-2 gap-2.5">
              <PerformanceCard label="Total Calls" value={totalCalls} />

              <PerformanceCard
                label="Acceptance Rate"
                value={acceptanceRate}
                valueClassName="text-emerald-600"
              />

              <PerformanceCard
                label="Response Time"
                value={responseTime}
              />

              <div className="min-h-[58px] rounded-2xl bg-[#e8efff] px-3 py-2.5">
                <p className="text-[9px] font-medium text-slate-500">
                  Avg Rating
                </p>

                <div className="mt-1 flex items-center gap-1">
                  <span className="text-[15px] font-bold leading-none text-slate-900">
                    {rj.rating || "4.9"}
                  </span>

                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                </div>
              </div>
            </div>
          </section>

          {/* Financial summary */}
          <section className="mt-5">
            <SectionHeader
              title="Financial Summary"
              action={
                <button
                  type="button"
                  onClick={() => onViewLedger?.(rj)}
                  className="text-[9px] font-semibold text-indigo-600 transition hover:text-indigo-800"
                >
                  View Ledger
                </button>
              }
            />

            <div className="rounded-xl border border-slate-100 bg-white px-4 py-4 shadow-sm">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium text-slate-400">
                    Today&apos;s Earnings
                  </span>

                  <span className="text-sm font-bold text-slate-800">
                    {rj.todaysEarn || "₹3,420"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium text-slate-400">
                    This Week
                  </span>

                  <span className="text-sm font-bold text-slate-800">
                    {weekEarnings}
                  </span>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-medium text-slate-400">
                      Current Balance
                    </span>

                    <span className="text-sm font-bold text-indigo-600">
                      {rj.wallet || "₹12,450"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 h-[70px] border-t border-slate-100 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={earningTrend}
                    margin={{
                      top: 4,
                      right: 4,
                      bottom: 0,
                      left: 4,
                    }}
                  >
                    <Tooltip
                      cursor={false}
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid #e2e8f0",
                        fontSize: 10,
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#625bf6"
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        </div>

        {/* Bottom action area */}
        <footer className="relative shrink-0 border-t border-indigo-100 bg-[#edf3ff] px-4 pb-3 pt-5">
          <button data-unwired
            type="button"
            aria-label="More actions"
            className="absolute left-1/2 top-0 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg transition hover:bg-indigo-700"
          >
            <Plus className="h-6 w-6" />
          </button>

          <div className="grid grid-cols-2 overflow-hidden rounded-full border border-slate-200 bg-white shadow-sm">
            <button
              type="button"
              onClick={() => onSendMessage?.(rj)}
              className="flex min-h-[34px] items-center justify-center gap-1.5 bg-indigo-600 px-3 text-[10px] font-bold text-white transition hover:bg-indigo-700"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Send Message
            </button>

            <button
              type="button"
              onClick={() => onCall?.(rj)}
              className="flex min-h-[34px] items-center justify-center gap-1.5 px-3 text-[10px] font-bold text-slate-900 transition hover:bg-slate-50"
            >
              <Phone className="h-3.5 w-3.5" />
              Call RJ
            </button>
          </div>
        </footer>
      </aside>
    </div>,
    document.body
  );
};

export default RJVerifiedModal;