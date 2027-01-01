import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  HeartPulse,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";

const ToggleSwitch = ({ enabled, onChange }) => {
  return (
    <button data-manage
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className={`relative h-5 w-10 rounded-full transition-colors duration-200 ${
        enabled ? "bg-indigo-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          enabled ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
};

const SettingRow = ({
  title,
  description,
  enabled,
  onChange,
  disabled = false,
}) => {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div>
        <p className="text-xs font-medium text-slate-700">{title}</p>

        <p className="mt-0.5 text-[11px] leading-4 text-slate-400">
          {description}
        </p>
      </div>

      <div className={disabled ? "pointer-events-none opacity-60" : ""}>
        <ToggleSwitch enabled={enabled} onChange={onChange} />
      </div>
    </div>
  );
};

const GatewayDetailsModal = ({
  gateway,
  isOpen,
  onClose,
  onSave,
  onDelete,
}) => {
  const [showApiKey, setShowApiKey] = useState(false);

  const [settings, setSettings] = useState({
    emiPayments: true,
    autoRefund: true,
    smartRetry: false,
  });

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!gateway) return;

    setShowApiKey(false);

    setSettings({
      emiPayments: gateway.emiPayments ?? true,
      autoRefund: gateway.autoRefund ?? true,
      smartRetry: gateway.smartRetry ?? false,
    });
  }, [gateway]);

  if (!isOpen || !gateway) return null;

  const Icon = gateway.icon;

  const handleSettingChange = (name, value) => {
    setSettings((previousSettings) => ({
      ...previousSettings,
      [name]: value,
    }));
  };

  const handleSave = () => {
    onSave?.({
      ...gateway,
      ...settings,
    });

    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close gateway details"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-slate-950/20 backdrop-blur-[1px]"
      />

      {/* Right drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="gateway-details-title"
        className="absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-white shadow-[-16px_0_50px_rgba(15,23,42,0.16)]"
      >
        {/* Header */}
        <header className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${gateway.iconBg}`}
            >
              <Icon size={19} className={gateway.iconColor} />
            </span>

            <div>
              <h2
                id="gateway-details-title"
                className="text-sm font-semibold text-slate-900"
              >
                {gateway.name}
              </h2>

              <div className="mt-1 flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    gateway.apiStatus === "Healthy"
                      ? "bg-emerald-500"
                      : "bg-slate-400"
                  }`}
                />

                <p
                  className={`text-[10px] font-semibold uppercase tracking-wide ${
                    gateway.apiStatus === "Healthy"
                      ? "text-emerald-500"
                      : "text-slate-400"
                  }`}
                >
                  {gateway.env} & synchronized
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </header>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Performance cards */}
          <section className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-indigo-50 px-4 py-3">
              <p className="text-[10px] font-medium text-slate-500">Latency</p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                {gateway.latency || "180ms"}
              </p>
            </div>

            <div className="rounded-xl bg-indigo-50 px-4 py-3">
              <p className="text-[10px] font-medium text-slate-500">
                Errors (24h)
              </p>

              <p className="mt-1 text-sm font-semibold text-rose-500">
                {gateway.errors24h || "02"}
              </p>
            </div>
          </section>

          {/* Technical information */}
          <section className="mt-6">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600">
              Technical Info
            </h3>

            <div className="mt-3 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[11px] text-slate-500">Merchant ID</span>

                <span className="font-mono text-[10px] font-medium text-slate-700">
                  {gateway.merchantId}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[11px] text-slate-500">API Version</span>

                <span className="font-mono text-[10px] font-medium text-slate-700">
                  {gateway.apiVersion || "v2.1.0-STABLE"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[11px] text-slate-500">
                  Webhook Status
                </span>

                <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-600">
                  <CheckCircle2 size={12} />
                  Connected
                </span>
              </div>
            </div>
          </section>

          <div className="my-5 border-t border-slate-100" />

          {/* Security */}
          <section>
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-indigo-500" />

              <h3 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600">
                Security & Settings
              </h3>
            </div>

            <div className="mt-4">
              <label
                htmlFor="gateway-api-key"
                className="text-[11px] font-medium text-slate-600"
              >
                Primary API Key
              </label>

              <div className="mt-2 flex h-10 items-center rounded-xl bg-indigo-50 px-3">
                <input
                  id="gateway-api-key"
                  type={showApiKey ? "text" : "password"}
                  readOnly
                  value={gateway.apiKey || "rzp_live_4x8k29283"}
                  className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowApiKey((currentValue) => !currentValue)}
                  className="ml-2 text-indigo-500 transition hover:text-indigo-700"
                  aria-label={showApiKey ? "Hide API key" : "Show API key"}
                >
                  {showApiKey ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="mt-4">
              <SettingRow
                title="EMI Payments"
                description="Enable multi-tenure plans"
                enabled={settings.emiPayments}
                onChange={(value) =>
                  handleSettingChange("emiPayments", value)
                }
              />

              <SettingRow
                title="Auto-Refund"
                description="Refund failed logic"
                enabled={settings.autoRefund}
                onChange={(value) => handleSettingChange("autoRefund", value)}
              />

              <SettingRow
                title="Smart Retry"
                description="3 retries on network failure"
                enabled={settings.smartRetry}
                onChange={(value) => handleSettingChange("smartRetry", value)}
              />
            </div>
          </section>

          <section className="mt-6 rounded-xl border border-slate-100 bg-slate-50 p-3">
            <div className="flex items-center gap-2">
              <HeartPulse size={14} className="text-emerald-500" />

              <p className="text-xs font-medium text-slate-700">
                Gateway health
              </p>
            </div>

            <p className="mt-1 text-[11px] leading-4 text-slate-400">
              API connection is stable and payment services are operating
              normally.
            </p>
          </section>
        </div>

        {/* Footer */}
        <footer className="flex items-center gap-3 border-t border-slate-100 bg-white px-6 py-4">
          <button data-manage
            type="button"
            onClick={handleSave}
            className="h-11 flex-1 rounded-xl bg-indigo-600 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99]"
          >
            Update Config
          </button>

          <button data-manage
            type="button"
            onClick={() => onDelete?.(gateway)}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-slate-500 transition hover:bg-rose-50 hover:text-rose-500"
            aria-label={`Delete ${gateway.name}`}
          >
            <Trash2 size={16} />
          </button>
        </footer>
      </aside>
    </div>,
    document.body
  );
};

export default GatewayDetailsModal;