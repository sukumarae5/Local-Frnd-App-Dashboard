import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Bold,
  Eye,
  Italic,
  List,
  Save,
  Star,
  X,
} from "lucide-react";

const fieldClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3 text-[12px] text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

const FAQModelbox = ({
  isOpen,
  faq,
  onClose,
  onSaveDraft,
  onPublish,
}) => {
  const [form, setForm] = useState({
    question: "",
    category: "Wallet & Coins",
    displayOrder: 1,
    answer: "",
    featured: true,
  });

  useEffect(() => {
    if (!faq) return;

    setForm({
      question: faq.question || "",
      category: faq.category || "Wallet & Coins",
      displayOrder: faq.displayOrder ?? 1,
      answer:
        faq.answer ||
        `To recharge your LokalFrnd wallet, follow these simple steps to ensure your coins are credited instantly. We support UPI, Credit/Debit Cards, and Net Banking across all major regions.

1. Open the LokalFrnd App and navigate to your Profile.
2. Tap on the Wallet icon in the top right corner.
3. Select your desired coin package or enter a custom amount.
4. Complete the transaction using our secure payment gateway.

Tip: Recharging during "Happy Hour" (6PM-8PM) grants an additional 5% bonus coins!`,
      featured: faq.featured ?? true,
    });
  }, [faq]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !faq || typeof document === "undefined") {
    return null;
  }

  const setValue = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* Background Overlay */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close FAQ editor"
        className="absolute inset-0 cursor-default bg-slate-950/25 backdrop-blur-[3px]"
      />

      {/* Right Side Model Box */}
      <aside
        role="dialog"
        aria-modal="true"
        className="absolute right-0 top-0 flex h-full w-full flex-col border-l border-slate-200 bg-white shadow-[-18px_0_45px_rgba(15,23,42,0.16)] sm:w-[390px]"
      >
        {/* Header */}
        <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"
            >
              <X size={17} />
            </button>

            <h2 className="text-[12px] font-medium text-slate-700">
              Edit FAQ
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button data-manage
              type="button"
              onClick={() =>
                onSaveDraft?.({
                  ...faq,
                  ...form,
                })
              }
              className="flex h-8 items-center gap-1.5 rounded-lg px-2 text-[10px] font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <Save size={12} />
              Save Draft
            </button>

            <button data-manage
              type="button"
              onClick={() =>
                onPublish?.({
                  ...faq,
                  ...form,
                })
              }
              className="h-8 rounded-full bg-indigo-600 px-4 text-[10px] font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
            >
              Publish Change
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          {/* Question Title */}
          <label className="block">
            <span className="text-[9px] font-bold uppercase tracking-[0.06em] text-slate-600">
              Question Title
            </span>

            <input
              value={form.question}
              onChange={(event) =>
                setValue("question", event.target.value)
              }
              className={`${fieldClass} mt-2`}
            />
          </label>

          {/* Category + Display Order */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label>
              <span className="text-[9px] font-bold uppercase tracking-[0.06em] text-slate-600">
                Category
              </span>

              <select
                value={form.category}
                onChange={(event) =>
                  setValue("category", event.target.value)
                }
                className={`${fieldClass} mt-2 appearance-none`}
              >
                <option>Wallet & Coins</option>
                <option>User Account</option>
                <option>Voice Calls</option>
                <option>RJ Earnings</option>
              </select>
            </label>

            <label>
              <span className="text-[9px] font-bold uppercase tracking-[0.06em] text-slate-600">
                Display Order
              </span>

              <input
                type="number"
                min="1"
                value={form.displayOrder}
                onChange={(event) =>
                  setValue(
                    "displayOrder",
                    Number(event.target.value)
                  )
                }
                className={`${fieldClass} mt-2`}
              />
            </label>
          </div>

          {/* Answer */}
          <section className="mt-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[9px] font-bold uppercase tracking-[0.06em] text-slate-600">
                Answer (Rich Text)
              </span>

              <div className="flex items-center gap-1.5 text-slate-500">
                <button data-unwired
                  type="button"
                  aria-label="Bold"
                  className="rounded p-1 hover:bg-slate-100"
                >
                  <Bold size={11} />
                </button>

                <button data-unwired
                  type="button"
                  aria-label="Italic"
                  className="rounded p-1 hover:bg-slate-100"
                >
                  <Italic size={11} />
                </button>

                <button data-unwired
                  type="button"
                  aria-label="Preview"
                  className="rounded p-1 hover:bg-slate-100"
                >
                  <Eye size={11} />
                </button>

                <button data-unwired
                  type="button"
                  aria-label="List"
                  className="rounded p-1 hover:bg-slate-100"
                >
                  <List size={11} />
                </button>
              </div>
            </div>

            <textarea
              value={form.answer}
              onChange={(event) =>
                setValue("answer", event.target.value)
              }
              rows={13}
              className="w-full resize-none rounded-xl border border-slate-200 bg-[#F5F6F8] px-3 py-3 text-[11px] leading-[17px] text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </section>

          {/* Featured FAQ */}
          <section className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-[#FAFBFD] px-4 py-3">
            <div className="flex items-center gap-3">
              <Star
                size={15}
                className="fill-indigo-600 text-indigo-600"
              />

              <div>
                <p className="text-[10px] font-semibold text-slate-700">
                  Featured FAQ
                </p>

                <p className="mt-0.5 text-[7px] text-slate-400">
                  Display this on the help center home page
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={form.featured}
              onClick={() =>
                setValue("featured", !form.featured)
              }
              className={`relative h-6 w-11 rounded-full transition ${
                form.featured
                  ? "bg-indigo-600"
                  : "bg-slate-300"
              }`}
            >
              <span
                className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  form.featured
                    ? "translate-x-6"
                    : "translate-x-1"
                }`}
              />
            </button>
          </section>

          {/* Last Edited */}
          <section className="mt-5">
            <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.06em] text-slate-600">
              Last Edited By
            </p>

            <div className="flex items-center gap-3 rounded-xl bg-[#F5F6F8] px-3 py-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-orange-500 text-[10px] font-bold text-white">
                AR
              </div>

              <div>
                <p className="text-[9px] font-semibold text-slate-700">
                  {faq.lastEditedBy || "Alex Rivera"}
                </p>

                <p className="text-[7px] text-slate-400">
                  Senior Content Manager •{" "}
                  {faq.lastEditedAt || "2 hours ago"}
                </p>
              </div>
            </div>
          </section>
        </div>
      </aside>
    </div>,
    document.body
  );
};

export default FAQModelbox;