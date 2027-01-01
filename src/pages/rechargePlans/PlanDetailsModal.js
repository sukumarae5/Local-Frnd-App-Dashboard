import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { TrendingUp, X } from "lucide-react";

const salesBars = [35, 55, 28, 45, 68, 56, 84];

const PlanDetailsModal = ({ plan, isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    validity: "",
    baseCoins: "",
    bonusCoins: "",
    status: "Active",
  });

  useEffect(() => {
    if (!plan) return;

    const baseCoins =
      plan.bonus?.split("+")[0]?.replace(/[^\d]/g, "") ||
      plan.coins ||
      "";

    const bonusCoins = plan.bonus?.match(/\+(\d+)/)?.[1] || "0";

    setFormData({
      name: plan.name || "",
      price: plan.price || "",
      validity: plan.validity?.replace(/[^\d]/g, "") || "",
      baseCoins,
      bonusCoins,
      status: plan.status || "Active",
    });
  }, [plan]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !plan) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSave = () => {
    const updatedPlan = {
      ...plan,
      name: formData.name,
      price: formData.price,
      validity: `${formData.validity} Days`,
      coins: `${Number(formData.baseCoins) + Number(formData.bonusCoins)}`,
      bonus: `${formData.baseCoins} +${formData.bonusCoins} Bonus`,
      status: formData.status,
    };

    console.log("Updated plan:", updatedPlan);
    onClose();
  };

  const modalContent = (
    <div className="fixed inset-0 z-[99999]">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close plan details"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-slate-900/25 backdrop-blur-[1px]"
      />

      {/* Right drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="plan-details-title"
        className="absolute right-0 top-0 flex h-dvh w-full max-w-[540px] flex-col bg-white shadow-[-20px_0_45px_rgba(15,23,42,0.18)]"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
          <div>
            <h2
              id="plan-details-title"
              className="text-xl font-bold text-[#07113b]"
            >
              {plan.name}
            </h2>

            <p className="mt-1 text-[11px] font-medium text-slate-400">
              ID: {plan.id} • Created 12 May, 2024
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-800 transition hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Performance Analytics */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#07113b]">
                Performance Analytics
              </h3>

              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
                <TrendingUp className="h-3.5 w-3.5" />
                +12%
              </span>
            </div>

            <div className="rounded-xl bg-[#edf1ff] px-3 pt-4">
              <div className="flex h-24 items-end gap-2">
                {salesBars.map((height, index) => (
                  <div
                    key={`${height}-${index}`}
                    style={{ height: `${height}%` }}
                    className={`flex-1 rounded-t-sm ${
                      index === salesBars.length - 1
                        ? "bg-[#6264d9]"
                        : index === 4
                          ? "bg-[#7b7de2]"
                          : "bg-[#b9c0f2]"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#eef2ff] px-4 py-3 text-center">
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                  Daily Sales
                </p>

                <p className="mt-1 text-lg font-bold text-[#020928]">
                  128
                </p>
              </div>

              <div className="rounded-xl bg-[#eef2ff] px-4 py-3 text-center">
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                  Conv. Rate
                </p>

                <p className="mt-1 text-lg font-bold text-[#020928]">
                  4.2%
                </p>
              </div>
            </div>
          </section>

          {/* Configuration */}
          <section className="mt-6">
            <h3 className="mb-4 text-sm font-semibold text-[#07113b]">
              Plan Configuration
            </h3>

            <FormField
              label="Display Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
            />

            <div className="mt-4 grid grid-cols-2 gap-4">
              <FormField
                label="Price (₹)"
                name="price"
                value={formData.price}
                onChange={handleChange}
                type="number"
              />

              <FormField
                label="Validity (Days)"
                name="validity"
                value={formData.validity}
                onChange={handleChange}
                type="number"
              />

              <FormField
                label="Base Coins"
                name="baseCoins"
                value={formData.baseCoins}
                onChange={handleChange}
                type="number"
              />

              <FormField
                label="Bonus Coins"
                name="bonusCoins"
                value={formData.bonusCoins}
                onChange={handleChange}
                type="number"
              />
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-medium text-slate-600">
                Status
              </p>

              <div className="flex items-center gap-5">
                {["Active", "Inactive"].map((status) => {
                  const checked = formData.status === status;

                  return (
                    <label
                      key={status}
                      className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                    >
                      <input
                        type="radio"
                        name="status"
                        value={status}
                        checked={checked}
                        onChange={handleChange}
                        className="sr-only"
                      />

                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          checked
                            ? "border-indigo-600 bg-indigo-600"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {checked && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>

                      {status}
                    </label>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Audit Logs */}
          <section className="mt-7">
            <h3 className="mb-4 text-sm font-semibold text-[#07113b]">
              Audit Logs
            </h3>

            <div>
              <AuditLog
                title="Price updated by Admin"
                date="24 Oct, 2024 • 10:45 AM"
                active
                showLine
              />

              <AuditLog
                title="Plan created"
                date="12 May, 2024 • 09:00 AM"
              />
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 justify-end gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>

          <button data-manage
            type="button"
            onClick={handleSave}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Save Changes
          </button>
        </div>
      </aside>
    </div>
  );

  return createPortal(modalContent, document.body);
};

const FormField = ({
  label,
  name,
  value,
  onChange,
  type = "text",
}) => (
  <div>
    <label
      htmlFor={name}
      className="mb-1.5 block text-xs font-medium text-slate-600"
    >
      {label}
    </label>

    <input
      id={name}
      name={name}
      type={type}
      min={type === "number" ? "0" : undefined}
      value={value}
      onChange={onChange}
      className="h-10 w-full rounded-lg border border-slate-200 bg-[#fafaff] px-3 text-sm text-[#10183f] outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
    />
  </div>
);

const AuditLog = ({
  title,
  date,
  active = false,
  showLine = false,
}) => (
  <div className="relative flex min-h-[58px] gap-3">
    <div className="relative flex w-3 shrink-0 justify-center">
      <span
        className={`mt-1.5 h-3 w-3 rounded-full border-[3px] ${
          active
            ? "border-indigo-100 bg-indigo-600"
            : "border-slate-100 bg-slate-400"
        }`}
      />

      {showLine && (
        <span className="absolute left-1/2 top-4 h-[42px] w-px -translate-x-1/2 bg-slate-200" />
      )}
    </div>

    <div>
      <p className="text-sm font-semibold text-[#11183c]">{title}</p>
      <p className="mt-1 text-[11px] text-slate-400">{date}</p>
    </div>
  </div>
);

export default PlanDetailsModal;