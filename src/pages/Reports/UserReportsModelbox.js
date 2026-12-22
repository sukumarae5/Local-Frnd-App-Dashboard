import React, { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
  X,
} from "lucide-react";

const defaultTransactions = [
  {
    id: 1,
    title: "Wallet Recharge",
    date: "15 Nov 2023 • UPI",
    amount: "+₹500.00",
    type: "credit",
  },
  {
    id: 2,
    title: "Coin Purchase (200)",
    date: "14 Nov 2023",
    amount: "-₹200.00",
    type: "debit",
  },
];

const UserReportsModelbox = ({
  isOpen,
  user,
  onClose,
  onManageAccess,
  onSendMessage,
  onSuspend,
  onViewTransactions,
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

  const transactions = useMemo(
    () => user?.transactions || defaultTransactions,
    [user]
  );

  if (!isOpen || !user || typeof document === "undefined") {
    return null;
  }

  const isPremium =
    user.subscription === "PREMIUM" ||
    user.subscription === "VIP ELITE";

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* BACKGROUND OVERLAY */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close user information"
        className="absolute inset-0 cursor-default bg-slate-950/25 backdrop-blur-[3px]"
      />

      {/* RIGHT SIDE MODEL BOX */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-information-title"
        className="
          absolute right-0 top-0
          flex h-full w-full flex-col
          border-l border-slate-200
          bg-white
          shadow-[-20px_0_45px_rgba(15,23,42,0.16)]
          sm:w-[310px]
        "
      >
        {/* HEADER */}
        <header className="flex h-[44px] shrink-0 items-center justify-between border-b border-slate-200 px-4">
          <h2
            id="user-information-title"
            className="text-[11px] font-semibold text-slate-800"
          >
            User Information
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"
          >
            <X size={15} />
          </button>
        </header>

        {/* SCROLLABLE CONTENT */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {/* PROFILE */}
          <section className="flex flex-col items-center text-center">
            <div className="relative">
              {user.photo ? (
                <img
                  src={user.photo}
                  alt={user.name}
                  className="h-[72px] w-[72px] rounded-full border-[4px] border-slate-100 object-cover shadow-sm"
                />
              ) : (
                <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-[4px] border-slate-100 bg-indigo-100 text-xl font-bold text-indigo-600">
                  {user.name
                    ?.split(" ")
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")}
                </div>
              )}

              <span className="absolute bottom-[4px] right-[2px] h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
            </div>

            <h3 className="mt-2 text-[11px] font-bold text-slate-800">
              {user.name}
            </h3>

            <p className="mt-1 text-[8px] text-slate-500">
              {user.userId} • User since{" "}
              {user.memberSince || user.regDate}
            </p>

            <div className="mt-2 flex items-center gap-1.5">
              <span className="rounded-full bg-emerald-50 px-2 py-1 text-[6px] font-bold text-emerald-600">
                VERIFIED
              </span>

              {isPremium && (
                <span className="rounded-full bg-indigo-50 px-2 py-1 text-[6px] font-bold text-indigo-600">
                  {user.subscription === "VIP ELITE"
                    ? "VIP ELITE"
                    : "PREMIUM"}
                </span>
              )}
            </div>
          </section>

          {/* SCORE CARDS */}
          <section className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-[10px] bg-[#F0F3FF] px-3 py-3">
              <p className="text-[6px] font-bold uppercase tracking-wide text-slate-500">
                Engagement Score
              </p>

              <p className="mt-1 text-[11px] font-bold text-indigo-600">
                {user.engagementScore || "94/100"}
              </p>
            </div>

            <div className="rounded-[10px] bg-[#F0F3FF] px-3 py-3">
              <p className="text-[6px] font-bold uppercase tracking-wide text-slate-500">
                Lifetime Spent
              </p>

              <p className="mt-1 text-[11px] font-bold text-emerald-600">
                {user.lifetimeSpent || "₹12,450"}
              </p>
            </div>
          </section>

          {/* ENGAGEMENT SUMMARY */}
          <section className="mt-5">
            <h4 className="border-b border-slate-100 pb-2 text-[9px] font-bold uppercase tracking-[0.06em] text-slate-600">
              Engagement Summary
            </h4>

            <div className="mt-2 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[8px] text-slate-500">
                  Total Voice Calls
                </span>

                <span className="text-[8px] font-semibold text-slate-800">
                  {user.totalVoiceCalls || "1,242 min"}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[8px] text-slate-500">
                  Messages Exchanged
                </span>

                <span className="text-[8px] font-semibold text-slate-800">
                  {user.messagesExchanged || "8,450"}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[8px] text-slate-500">
                  Gifts Received
                </span>

                <span className="text-[8px] font-semibold text-slate-800">
                  {user.giftsReceived || "124"}
                </span>
              </div>
            </div>
          </section>

          {/* RECENT TRANSACTIONS */}
          <section className="mt-5">
            <h4 className="border-b border-slate-100 pb-2 text-[9px] font-bold uppercase tracking-[0.06em] text-slate-600">
              Recent Wallet Transactions
            </h4>

            <div className="mt-2 space-y-3">
              {transactions.map((transaction) => {
                const isCredit =
                  transaction.type === "credit";

                return (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] ${
                          isCredit
                            ? "bg-emerald-50 text-emerald-500"
                            : "bg-red-50 text-red-500"
                        }`}
                      >
                        {isCredit ? "+" : "−"}
                      </span>

                      <div>
                        <p className="text-[8px] font-semibold text-slate-700">
                          {transaction.title}
                        </p>

                        <p className="mt-0.5 text-[6px] text-slate-400">
                          {transaction.date}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-[8px] font-bold ${
                        isCredit
                          ? "text-emerald-600"
                          : "text-red-600"
                      }`}
                    >
                      {transaction.amount}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onViewTransactions?.(user)}
              className="mt-4 w-full text-center text-[8px] font-semibold text-indigo-600 transition hover:text-indigo-700"
            >
              View All Transactions
            </button>
          </section>

          {/* ACCOUNT DETAILS */}
          <section className="mt-5 border-t border-slate-100 pt-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                <p className="text-[6px] uppercase text-slate-400">
                  Wallet
                </p>

                <p className="mt-1 text-[9px] font-semibold text-slate-700">
                  {user.walletAmount}
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 px-3 py-2">
                <p className="text-[6px] uppercase text-slate-400">
                  Coins
                </p>

                <p className="mt-1 text-[9px] font-semibold text-slate-700">
                  {user.coins}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* FOOTER */}
        <footer className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onManageAccess?.(user)}
              className="flex h-9 items-center justify-center gap-1.5 rounded-[9px] border border-slate-300 bg-white text-[8px] font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ShieldCheck size={11} />
              Manage Access
            </button>

            <button
              type="button"
              onClick={() => onSendMessage?.(user)}
              className="flex h-9 items-center justify-center gap-1.5 rounded-[9px] bg-indigo-600 text-[8px] font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
            >
              <MessageSquare size={11} />
              Send Message
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSuspend?.(user)}
            className="mt-2 h-8 w-full rounded-[9px] bg-red-50 text-[8px] font-semibold text-red-600 transition hover:bg-red-100"
          >
            Suspend Account
          </button>
        </footer>
      </aside>
    </div>,
    document.body
  );
};

export default UserReportsModelbox;