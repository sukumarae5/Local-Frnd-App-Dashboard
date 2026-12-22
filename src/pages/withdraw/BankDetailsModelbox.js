import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  Hourglass,
  Mail,
  MessageSquareText,
  Phone,
  UserCheck,
  X,
} from "lucide-react";

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const Avatar = ({ name, src }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-full border-[3px] border-white bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg">
      {src && !imageError ? (
        <img
          src={src}
          alt={name}
          onError={() => setImageError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-xl font-bold text-white">
          {getInitials(name)}
        </div>
      )}
    </div>
  );
};

const DetailCard = ({ label, value }) => (
  <div className="min-h-[58px] rounded-xl border border-[#ECECFA] bg-[#F7F7FD] px-3 py-2.5">
    <p className="text-[9px] font-bold uppercase tracking-[0.04em] text-slate-400">
      {label}
    </p>

    <p className="mt-1 break-all text-[12px] font-semibold leading-4 text-slate-800">
      {value || "—"}
    </p>
  </div>
);

const ChecklistItem = ({ item }) => {
  const isSuccess = item.state === "success";

  return (
    <div
      className={`flex min-h-[42px] items-center justify-between gap-3 rounded-xl border px-3 py-2.5 ${
        isSuccess
          ? "border-emerald-100 bg-emerald-50 text-emerald-700"
          : "border-amber-100 bg-amber-50 text-amber-700"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {isSuccess ? (
          <CheckCircle2 size={17} className="shrink-0" />
        ) : (
          <Hourglass size={17} className="shrink-0" />
        )}

        <span className="truncate text-[12px] font-semibold">
          {item.label}
        </span>
      </div>

      <span
        className={`shrink-0 rounded px-1.5 py-0.5 text-[8px] font-bold uppercase ${
          isSuccess
            ? "text-emerald-600"
            : "bg-amber-200 text-amber-700"
        }`}
      >
        {item.meta}
      </span>
    </div>
  );
};

const BankDetailsModelbox = ({
  isOpen,
  account,
  onClose,
  onApprove,
  onReject,
}) => {
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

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
    setNote("");
    setMessage("");
  }, [account?.id]);

  if (!isOpen || !account || typeof document === "undefined") {
    return null;
  }

  const checklist = account.checklist || [
    {
      label: "Aadhaar Verified",
      meta: "DIGILOCKER",
      state: "success",
    },
    {
      label: "PAN Card Match",
      meta: "98% SCORE",
      state: "success",
    },
    {
      label: "Penny Drop Test",
      meta: "RETRY",
      state: "warning",
    },
  ];

  const handleApprove = () => {
    onApprove?.(account, note);
    setMessage("Account approved successfully.");
  };

  const handleReject = () => {
    onReject?.(account, note);
    setMessage("Account rejected successfully.");
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* Background overlay */}
      <button
        type="button"
        aria-label="Close verification details"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-slate-950/20 backdrop-blur-[1px]"
      />

      {/* Right-side modal */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="bank-details-modal-title"
        className="absolute right-0 top-0 flex h-full w-full flex-col bg-white shadow-[-16px_0_40px_rgba(15,23,42,0.16)] sm:max-w-[400px]"
      >
        {/* Header */}
        <div className="flex h-[58px] shrink-0 items-center justify-between border-b border-slate-100 px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <UserCheck size={18} />
            </div>

            <div className="min-w-0">
              <h2
                id="bank-details-modal-title"
                className="truncate text-[15px] font-bold text-slate-900"
              >
                Verification Details
              </h2>

              <p className="truncate text-[9px] font-medium text-slate-400">
                ID: {account.verificationId || account.id}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5 pt-3 [scrollbar-width:thin]">
          {/* User profile */}
          <section className="flex flex-col items-center pb-6 pt-1 text-center">
            <Avatar name={account.name} src={account.avatar} />

            <h3 className="mt-3 text-[17px] font-bold leading-5 text-slate-900">
              {account.name}
            </h3>

            <p className="mt-1 text-[10px] font-medium text-slate-500">
              Joined: {account.joined || "Jan 12, 2024"} • Rating:{" "}
              {account.rating || "4.8"}★
            </p>

            <div className="mt-3 flex items-center gap-2">
              <a
                href={`tel:${account.phone || ""}`}
                aria-label={`Call ${account.name}`}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition hover:bg-indigo-100"
              >
                <Phone size={15} />
              </a>

              <a
                href={`mailto:${account.email || ""}`}
                aria-label={`Email ${account.name}`}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition hover:bg-indigo-100"
              >
                <Mail size={15} />
              </a>

              <button
                type="button"
                aria-label={`Message ${account.name}`}
                onClick={() =>
                  setMessage(`Message option opened for ${account.name}.`)
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition hover:bg-indigo-100"
              >
                <MessageSquareText size={15} />
              </button>
            </div>
          </section>

          {/* Submitted details */}
          <section className="border-t border-slate-100 pt-5">
            <h4 className="mb-3 text-[10px] font-extrabold uppercase tracking-[0.06em] text-slate-500">
              Submitted Details
            </h4>

            <div className="grid grid-cols-2 gap-2.5">
              <DetailCard
                label="Bank Name"
                value={account.bank}
              />

              <DetailCard
                label="Acc Type"
                value={account.bankType || account.accountType}
              />

              <DetailCard
                label="IFSC Code"
                value={account.ifsc}
              />

              <DetailCard
                label="UPI ID"
                value={account.upi}
              />
            </div>
          </section>

          {/* Verification checklist */}
          <section className="mt-5">
            <h4 className="mb-3 text-[10px] font-extrabold uppercase tracking-[0.06em] text-slate-500">
              Verification Checklist
            </h4>

            <div className="space-y-2">
              {checklist.map((item) => (
                <ChecklistItem
                  key={item.label}
                  item={item}
                />
              ))}
            </div>
          </section>

          {/* Admin notes */}
          <section className="mt-5">
            <label
              htmlFor="bank-admin-note"
              className="mb-2 block text-[10px] font-bold text-slate-600"
            >
              Admin Internal Notes
            </label>

            <textarea
              id="bank-admin-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Add a note about this account..."
              rows={3}
              className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2.5 text-[11px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </section>

          {message && (
            <div className="mt-3 rounded-lg bg-indigo-50 px-3 py-2 text-[11px] font-semibold text-indigo-600">
              {message}
            </div>
          )}
        </div>

        {/* Bottom buttons */}
        <div className="grid shrink-0 grid-cols-2 gap-2.5 border-t border-slate-100 bg-white px-4 py-3">
          <button
            type="button"
            onClick={handleReject}
            className="h-10 rounded-xl border border-red-400 bg-white text-[12px] font-bold text-red-500 transition hover:bg-red-50"
          >
            Reject Account
          </button>

          <button
            type="button"
            onClick={handleApprove}
            className="h-10 rounded-xl bg-indigo-600 text-[12px] font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Approve Account
          </button>
        </div>
      </aside>
    </div>,
    document.body
  );
};

export default BankDetailsModelbox;