import React, { useState } from "react";
import { X, Upload } from "lucide-react";

const initialForm = {
  code: "",
  displayName: "",
  shortDescription: "",
  detailedDescription: "",
  planType: "premium",
  badgeText: "",
  themeColor: "#4140D1",
  baseCoins: "",
  bonusCoins: "",
  minutes: "0",
  validityDays: "",
  originalPrice: "",
  discountPercent: "",
  displayPriority: "1",
  isFeatured: "false",
  isPremiumBadge: "false",
  cashbackEnabled: "false",
  isDraft: "false",
};

const AddPlan = ({
  isOpen,
  onClose,
  onSave,
  loading,
  error,
}) => {
  const [form, setForm] = useState(initialForm);
  const [icon, setIcon] = useState(null);
  const [banner, setBanner] = useState(null);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      // Blank optional fields are left out so the backend applies its defaults.
      if (value !== "") formData.append(key, value);
    });

    if (icon) {
      formData.append("icon", icon);
    }

    if (banner) {
      formData.append("banner", banner);
    }

    onSave(formData);
  };

  const inputClass =
    "mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const labelClass =
    "text-xs font-medium text-gray-600";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/40 p-4">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

        {/* Header */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Add New Plan
            </h2>

            <p className="mt-0.5 text-xs text-gray-400">
              Create a new recharge plan
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            {/* CODE */}

            <label className={labelClass}>
              Code *

              <input
                name="code"
                value={form.code}
                onChange={handleChange}
                placeholder="PREMIUM_SAVER"
                required
                className={inputClass}
              />
            </label>

            {/* DISPLAY NAME */}

            <label className={labelClass}>
              Display Name *

              <input
                name="displayName"
                value={form.displayName}
                onChange={handleChange}
                placeholder="Premium Saver Pack"
                required
                className={inputClass}
              />
            </label>

            {/* PLAN TYPE */}

            <label className={labelClass}>
              Plan Type *

              <select
                name="planType"
                value={form.planType}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="premium">
                  Premium
                </option>

                <option value="standard">
                  Standard
                </option>

                <option value="basic">
                  Basic
                </option>
              </select>
            </label>

            {/* BADGE */}

            <label className={labelClass}>
              Badge Text

              <input
                name="badgeText"
                value={form.badgeText}
                onChange={handleChange}
                placeholder="Best Seller"
                className={inputClass}
              />
            </label>

            {/* SHORT DESCRIPTION */}

            <label className={`${labelClass} md:col-span-2`}>
              Short Description

              <input
                name="shortDescription"
                value={form.shortDescription}
                onChange={handleChange}
                placeholder="Best value for long-term users"
                className={inputClass}
              />
            </label>

            {/* DETAILED DESCRIPTION */}

            <label className={`${labelClass} md:col-span-2`}>
              Detailed Description

              <textarea
                name="detailedDescription"
                value={form.detailedDescription}
                onChange={handleChange}
                rows={3}
                placeholder="800 base coins plus 200 bonus, never expire."
                className={`${inputClass} resize-none`}
              />
            </label>

            {/* THEME */}

            <label className={labelClass}>
              Theme Color

              <div className="mt-1 flex gap-2">
                <input
                  type="color"
                  name="themeColor"
                  value={form.themeColor}
                  onChange={handleChange}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-gray-200"
                />

                <input
                  name="themeColor"
                  value={form.themeColor}
                  onChange={handleChange}
                  className={inputClass.replace(
                    "mt-1",
                    ""
                  )}
                />
              </div>
            </label>

            {/* BASE COINS */}

            <label className={labelClass}>
              Base Coins *

              <input
                type="number"
                name="baseCoins"
                value={form.baseCoins}
                onChange={handleChange}
                placeholder="800"
                required
                className={inputClass}
              />
            </label>

            {/* BONUS */}

            <label className={labelClass}>
              Bonus Coins

              <input
                type="number"
                name="bonusCoins"
                value={form.bonusCoins}
                onChange={handleChange}
                placeholder="200"
                className={inputClass}
              />
            </label>

            {/* MINUTES */}

            <label className={labelClass}>
              Minutes

              <input
                type="number"
                name="minutes"
                value={form.minutes}
                onChange={handleChange}
                className={inputClass}
              />
            </label>

            {/* VALIDITY */}

            <label className={labelClass}>
              Validity Days *

              <input
                type="number"
                name="validityDays"
                value={form.validityDays}
                onChange={handleChange}
                placeholder="28"
                required
                className={inputClass}
              />
            </label>

            {/* PRICE */}

            <label className={labelClass}>
              Original Price *

              <input
                type="number"
                name="originalPrice"
                value={form.originalPrice}
                onChange={handleChange}
                placeholder="599"
                required
                className={inputClass}
              />
            </label>

            {/* DISCOUNT */}

            <label className={labelClass}>
              Discount Percent

              <input
                type="number"
                name="discountPercent"
                value={form.discountPercent}
                onChange={handleChange}
                placeholder="17"
                className={inputClass}
              />
            </label>

            {/* PRIORITY */}

            <label className={labelClass}>
              Display Priority

              <input
                type="number"
                name="displayPriority"
                value={form.displayPriority}
                onChange={handleChange}
                className={inputClass}
              />
            </label>

            {/* FEATURED */}

            <label className={labelClass}>
              Featured

              <select
                name="isFeatured"
                value={form.isFeatured}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            </label>

            {/* PREMIUM BADGE */}

            <label className={labelClass}>
              Premium Badge

              <select
                name="isPremiumBadge"
                value={form.isPremiumBadge}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            </label>

            {/* CASHBACK */}

            <label className={labelClass}>
              Cashback Enabled

              <select
                name="cashbackEnabled"
                value={form.cashbackEnabled}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            </label>

            {/* DRAFT */}

            <label className={labelClass}>
              Draft

              <select
                name="isDraft"
                value={form.isDraft}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            </label>

            {/* ICON */}

            <label className={labelClass}>
              Icon

              <div className="mt-1 rounded-xl border border-dashed border-gray-300 p-3">
                <div className="flex items-center gap-2">
                  <Upload className="h-4 w-4 text-indigo-500" />

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) =>
                      setIcon(
                        event.target.files?.[0] ||
                          null
                      )
                    }
                    className="w-full text-xs text-gray-500"
                  />
                </div>
              </div>
            </label>

            {/* BANNER */}

            <label className={labelClass}>
              Banner

              <div className="mt-1 rounded-xl border border-dashed border-gray-300 p-3">
                <div className="flex items-center gap-2">
                  <Upload className="h-4 w-4 text-indigo-500" />

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) =>
                      setBanner(
                        event.target.files?.[0] ||
                          null
                      )
                    }
                    className="w-full text-xs text-gray-500"
                  />
                </div>
              </div>
            </label>
          </div>

          {/* ERROR */}

          {error && (
            <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* BUTTONS */}

          <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="min-w-[120px] rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Saving..."
                : "Save Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPlan;