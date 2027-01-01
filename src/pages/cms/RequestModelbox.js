import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  LockKeyhole,
  Paperclip,
  Send,
  UserRound,
  X,
} from "lucide-react";

const defaultConversation = [
  {
    id: 1,
    type: "customer",
    text:
      "Hi team, I'm unable to book a heritage walk in Charminar. The payment page keeps refreshing. Can you help?",
    time: "10:42 AM",
  },
  {
    id: 2,
    type: "assignment",
    text: "ASSIGNED TO: SNEHA R.",
  },
  {
    id: 3,
    type: "agent",
    text:
      "Hello Arjun, sorry for the trouble. We've identified a cache issue in the mobile app. Please clear cache or try on web.",
    time: "11:15 AM",
  },
  {
    id: 4,
    type: "customer",
    text:
      "Still seeing the issue on Chrome Desktop too. Screenshot attached.",
    time: "11:50 AM",
    attachment: true,
  },
];

const initialsFromName = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const RequestModelbox = ({
  isOpen,
  request,
  onClose,
  onReply,
  onEscalate,
  onResolve,
}) => {
  const [internalNote, setInternalNote] = useState("");

  useEffect(() => {
    if (!request) return;

    setInternalNote(
      request.internalNote ||
        "Potential database sync lag in the payment microservice. Escalating to Dev team."
    );
  }, [request]);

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

  const conversation = useMemo(
    () => request?.conversation || defaultConversation,
    [request]
  );

  if (!isOpen || !request || typeof document === "undefined") {
    return null;
  }

  const initials =
    request.initials || initialsFromName(request.customer);

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* Background overlay */}
      <button
        type="button"
        aria-label="Close request details"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-slate-900/25 backdrop-blur-[3px]"
      />

      {/* Right side model box */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-modelbox-title"
        className="absolute right-0 top-0 flex h-full w-full flex-col overflow-hidden rounded-l-[18px] border-l border-slate-200 bg-white shadow-[-20px_0_48px_rgba(15,23,42,0.18)] sm:w-[288px]"
      >
        {/* Header */}
        <header className="flex h-[57px] shrink-0 items-center justify-between border-b border-slate-200 px-4">
          <div className="min-w-0">
            <h2
              id="request-modelbox-title"
              className="truncate text-[11px] font-bold text-slate-900"
            >
              Request #{request.id.replace("#", "")}
            </h2>

            <p className="mt-0.5 truncate text-[7px] text-slate-400">
              {request.category || "Technical Support"} Inquiry •{" "}
              {request.age || "2h ago"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"
          >
            <X size={15} />
          </button>
        </header>

        {/* Scrollable body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-3">
          {/* User details */}
          <section className="flex items-center justify-between rounded-[12px] bg-[#F5F6F8] px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                  request.avatarBg || "bg-indigo-600"
                } ${
                  request.avatarText?.includes("text-")
                    ? request.avatarText
                    : "text-white"
                }`}
              >
                {initials}
              </span>

              <div className="min-w-0">
                <p className="truncate text-[9px] font-semibold text-slate-800">
                  {request.customer}
                </p>

                <p className="truncate text-[6px] text-slate-400">
                  {request.membership || "Pro Member"} •{" "}
                  {request.location || "Hyderabad"}
                </p>
              </div>
            </div>

            <button data-unwired
              type="button"
              aria-label="Open customer profile"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-indigo-600 transition hover:bg-indigo-50"
            >
              <UserRound size={13} />
            </button>
          </section>

          {/* Conversation history */}
          <section className="mt-4">
            <p className="mb-3 text-[7px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Conversation History
            </p>

            <div className="space-y-2.5">
              {conversation.map((message) => {
                if (message.type === "assignment") {
                  return (
                    <div
                      key={message.id}
                      className="flex justify-center py-0.5"
                    >
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[5px] font-bold text-amber-600">
                        {message.text}
                      </span>
                    </div>
                  );
                }

                const isAgent = message.type === "agent";

                return (
                  <div
                    key={message.id}
                    className={`flex ${
                      isAgent ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[92%] rounded-[12px] px-3 py-2.5 ${
                        isAgent
                          ? "bg-[#EFEDFF] text-[#A8A2F8]"
                          : "bg-[#ECEEEF] text-slate-700"
                      }`}
                    >
                      <p className="text-[8px] leading-[13px]">
                        {message.text}
                      </p>

                      {/* Attachment preview */}
                      {message.attachment && (
                        <div className="mt-2 flex h-[42px] w-[48px] items-center justify-center rounded-md bg-white shadow-sm">
                          <div className="relative h-[32px] w-[16px] rounded-[3px] border border-slate-300 bg-white">
                            <div className="h-1.5 rounded-t-[2px] bg-slate-800" />

                            <div className="mx-1 mt-1 h-1 rounded bg-cyan-300" />

                            <div className="mx-1 mt-1 h-1 rounded bg-rose-300" />

                            <div className="mx-1 mt-1 h-1 rounded bg-indigo-300" />

                            <div className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-slate-300" />
                          </div>
                        </div>
                      )}

                      <p
                        className={`mt-1 text-right text-[5px] ${
                          isAgent
                            ? "text-indigo-300"
                            : "text-slate-400"
                        }`}
                      >
                        {message.time}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Internal notes */}
          <section className="mt-3 rounded-[12px] border border-amber-200 bg-[#FFFDF5]">
            <div className="flex items-center gap-1.5 px-3 pt-2.5">
              <LockKeyhole
                size={10}
                className="text-amber-600"
              />

              <p className="text-[7px] font-bold uppercase tracking-wide text-amber-700">
                Internal Notes
              </p>
            </div>

            <textarea
              value={internalNote}
              onChange={(event) =>
                setInternalNote(event.target.value)
              }
              rows={3}
              className="w-full resize-none bg-transparent px-3 pb-2.5 pt-2 text-[8px] leading-[13px] text-amber-800 outline-none"
            />
          </section>
        </div>

        {/* Bottom buttons */}
        <footer className="shrink-0 border-t border-slate-200 bg-white px-3.5 py-3">
          <div className="grid grid-cols-[1fr_36px] gap-2">
            <button
              type="button"
              onClick={() =>
                onReply?.({
                  ...request,
                  internalNote,
                })
              }
              className="flex h-9 items-center justify-center gap-1.5 rounded-[9px] bg-indigo-600 text-[8px] font-bold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
            >
              <Send size={11} />

              Reply to Customer
            </button>

            <button data-unwired
              type="button"
              aria-label="Attach file"
              className="flex h-9 items-center justify-center rounded-[9px] bg-slate-100 text-slate-600 transition hover:bg-slate-200"
            >
              <Paperclip size={13} />
            </button>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                onEscalate?.({
                  ...request,
                  internalNote,
                })
              }
              className="h-7 rounded-full border border-red-200 bg-white text-[6px] font-semibold text-red-600 transition hover:bg-red-50"
            >
              Escalate
            </button>

            <button
              type="button"
              onClick={() =>
                onResolve?.({
                  ...request,
                  internalNote,
                })
              }
              className="flex h-7 items-center justify-center gap-1 rounded-full border border-emerald-200 bg-white text-[6px] font-semibold text-emerald-600 transition hover:bg-emerald-50"
            >
              <CheckCircle2 size={9} />

              Mark Resolved
            </button>
          </div>
        </footer>
      </aside>
    </div>,
    document.body
  );
};

export default RequestModelbox;