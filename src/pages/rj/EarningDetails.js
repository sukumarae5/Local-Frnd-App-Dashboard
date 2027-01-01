import React, { useEffect, useState } from "react";
import {
  X,
  Wallet,
  CreditCard,
  Gift,
  Pencil,
  Download,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

/* -------------------------------------------------------------------------- */
/*                            Modal reusable sections                         */
/* -------------------------------------------------------------------------- */

function RJProfileAvatar({ rj }) {
  if (rj?.avatarUrl) {
    return (
      <img
        src={rj.avatarUrl}
        alt={rj.name}
        className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-indigo-100"
      />
    );
  }

  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white ring-2 ring-indigo-100">
      {rj?.avatar || "RJ"}
    </span>
  );
}

function PrimaryActionButton({
  icon: Icon,
  label,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[86px] flex-col items-center justify-center gap-2 rounded-2xl border border-indigo-100 bg-[#f7f5ff] px-3 text-sm font-semibold text-indigo-600 transition hover:border-indigo-300 hover:bg-indigo-50 active:scale-[0.98]"
    >
      <Icon className="h-5 w-5" strokeWidth={1.8} />
      <span>{label}</span>
    </button>
  );
}

function SecondaryActionButton({
  icon: Icon,
  label,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
    >
      <Icon className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
}

function BreakdownRow({
  label,
  value,
  highlighted = false,
}) {
  return (
    <div
      className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm ${
        highlighted
          ? "bg-gradient-to-r from-indigo-600 to-violet-500 font-semibold text-white shadow-sm"
          : "bg-[#f0f3ff] text-slate-600"
      }`}
    >
      <span>{label}</span>

      <span
        className={
          highlighted
            ? "font-bold text-white"
            : "font-bold text-slate-800"
        }
      >
        {value}
      </span>
    </div>
  );
}

function DailyTrendChart({ data }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3">
      <h3 className="mb-3 text-xs font-semibold text-slate-600">
        Daily Trend
      </h3>

      <div className="h-28">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 4,
              right: 0,
              bottom: 0,
              left: 0,
            }}
          >
            <Tooltip
              cursor={{ fill: "transparent" }}
              formatter={(value) => [`₹${value}`, "Earnings"]}
              contentStyle={{
                borderRadius: "10px",
                border: "1px solid #E2E8F0",
                boxShadow: "0 6px 20px rgba(15, 23, 42, 0.08)",
                fontSize: "12px",
              }}
            />

            <Bar
              dataKey="value"
              radius={[3, 3, 0, 0]}
              barSize={13}
            >
              {data.map((item, index) => (
                <Cell
                  key={`${item.day}-${index}`}
                  fill={
                    index === data.length - 1
                      ? "#4F46E5"
                      : "#D7D9FA"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function SourceMixChart({ data }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3">
      <h3 className="text-xs font-semibold text-slate-600">
        Source Mix
      </h3>

      <div className="relative mx-auto h-[92px] w-[110px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              formatter={(value) => [`${value}%`, "Source"]}
              contentStyle={{
                borderRadius: "10px",
                border: "1px solid #E2E8F0",
                fontSize: "12px",
              }}
            />

            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={27}
              outerRadius={40}
              paddingAngle={1}
              stroke="none"
              startAngle={90}
              endAngle={-270}
            >
              {data.map((item) => (
                <Cell key={item.name} fill={item.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[9px] font-bold leading-none text-slate-700">
            Source
          </span>

          <span className="text-[9px] font-bold leading-none text-slate-700">
            Mix
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {data.map((item) => (
          <div
            key={item.name}
            className="flex items-center gap-1"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />

            <span className="text-[8px] font-semibold uppercase text-slate-500">
              {item.shortName || item.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PayoutHistory({ payouts }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-700">
          Payout History
        </h3>

        <button data-unwired
          type="button"
          className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
        >
          View All
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="grid grid-cols-[1fr_1fr_0.75fr] bg-[#eef2ff] px-3 py-2">
          <span className="text-[9px] font-bold uppercase text-slate-400">
            Date
          </span>

          <span className="text-[9px] font-bold uppercase text-slate-400">
            Amount
          </span>

          <span className="text-[9px] font-bold uppercase text-slate-400">
            Status
          </span>
        </div>

        {payouts.map((payout, index) => (
          <div
            key={`${payout.date}-${payout.amount}`}
            className={`grid grid-cols-[1fr_1fr_0.75fr] items-center px-3 py-3 text-xs ${
              index !== payouts.length - 1
                ? "border-b border-slate-100"
                : ""
            }`}
          >
            <span className="text-slate-600">{payout.date}</span>

            <span className="font-bold text-slate-800">
              {payout.amount}
            </span>

            <span className="font-bold text-emerald-600">
              {payout.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function CommissionSettings({
  commission,
  dynamicMultiplier,
  onToggleMultiplier,
}) {
  const commissionNumber =
    Number.parseFloat(commission) || 15;

  return (
    <section className="rounded-2xl border border-indigo-100 bg-[#f3f5ff] p-4">
      <h3 className="text-xs font-bold text-indigo-600">
        Commission Settings
      </h3>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-700">
          Standard Voice Commission
        </span>

        <span className="text-xs font-bold text-slate-800">
          {commission}
        </span>
      </div>

      <div className="relative mt-3 h-1.5 rounded-full bg-indigo-100">
        <div
          className="h-full rounded-full bg-indigo-600"
          style={{
            width: `${Math.min(commissionNumber, 100)}%`,
          }}
        />

        <span
          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600 shadow-sm"
          style={{
            left: `${Math.min(
              Math.max(commissionNumber, 3),
              97
            )}%`,
          }}
        />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-700">
          Enable Dynamic Multiplier
        </span>

        <button
          type="button"
          role="switch"
          aria-checked={dynamicMultiplier}
          onClick={onToggleMultiplier}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${
            dynamicMultiplier
              ? "bg-indigo-600"
              : "bg-slate-300"
          }`}
        >
          <span
            className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
              dynamicMultiplier ? "left-6" : "left-1"
            }`}
          />
        </button>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Earning modal                                 */
/* -------------------------------------------------------------------------- */

const EarningDetails = ({
  isOpen,
  rj,
  onClose,
  onProcessPayout,
  onAddBonus,
  onEditCommission,
  onDownloadStatement,
}) => {
  const [dynamicMultiplier, setDynamicMultiplier] =
    useState(false);

  useEffect(() => {
    setDynamicMultiplier(Boolean(rj?.dynamicMultiplier));
  }, [rj]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscapeKey = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscapeKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener(
        "keydown",
        handleEscapeKey
      );
    };
  }, [isOpen, onClose]);

  if (!isOpen || !rj) {
    return null;
  }

  const handleModalClick = (event) => {
    event.stopPropagation();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex justify-end bg-slate-950/30 backdrop-blur-[1px]"
      onMouseDown={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="earning-details-title"
        onMouseDown={handleModalClick}
        className="h-dvh w-full overflow-y-auto bg-white shadow-[-14px_0_35px_rgba(15,23,42,0.16)] [scrollbar-width:none] sm:max-w-[440px] sm:rounded-l-[28px] [&::-webkit-scrollbar]:hidden"
      >
        {/* Header */}
        <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur">
          <div className="flex items-start gap-3">
            <RJProfileAvatar rj={rj} />

            <div className="min-w-0 flex-1">
              <h2
                id="earning-details-title"
                className="truncate text-base font-bold text-slate-800"
              >
                {rj.name}
              </h2>

              <p className="mt-0.5 truncate text-xs text-slate-500">
                ID: {rj.rjCode} | {rj.category}
              </p>

              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600">
                <Wallet className="h-3.5 w-3.5" />
                Wallet: {rj.wallet}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close earning details"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="space-y-5 px-5 py-5">
          {/* Main buttons */}
          <div className="grid grid-cols-2 gap-3">
            <PrimaryActionButton
              icon={CreditCard}
              label="Process Payout"
              onClick={() => onProcessPayout?.(rj)}
            />

            <PrimaryActionButton
              icon={Gift}
              label="Add Bonus"
              onClick={() => onAddBonus?.(rj)}
            />
          </div>

          {/* Secondary buttons */}
          <div className="flex flex-col gap-2 min-[390px]:flex-row">
            <SecondaryActionButton
              icon={Pencil}
              label="Edit Commission"
              onClick={() => onEditCommission?.(rj)}
            />

            <SecondaryActionButton
              icon={Download}
              label="Download Statement"
              onClick={() => onDownloadStatement?.(rj)}
            />
          </div>

          {/* Earnings breakdown */}
          <section>
            <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-700">
              Earnings Breakdown (Today)
            </h3>

            <div className="space-y-2">
              <BreakdownRow
                label="Voice Calls"
                value={rj.voiceCalls}
              />

              <BreakdownRow
                label={`Commission (${rj.commission})`}
                value={rj.commissionAmount}
              />

              <BreakdownRow
                label="Referral Bonus"
                value={rj.referralBonus}
              />

              <BreakdownRow
                label="Net Earnings"
                value={rj.todays}
                highlighted
              />
            </div>
          </section>

          {/* Graphs */}
          <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
            <DailyTrendChart data={rj.dailyTrend} />
            <SourceMixChart data={rj.sourceMix} />
          </div>

          {/* Payout table */}
          <PayoutHistory payouts={rj.payoutHistory} />

          {/* Commission card */}
          <CommissionSettings
            commission={rj.commission}
            dynamicMultiplier={dynamicMultiplier}
            onToggleMultiplier={() =>
              setDynamicMultiplier(
                (currentValue) => !currentValue
              )
            }
          />
        </div>
      </section>
    </div>
  );
};

export default EarningDetails;