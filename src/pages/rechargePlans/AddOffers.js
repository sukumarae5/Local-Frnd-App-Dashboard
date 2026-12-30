import React, {
  useState,
  useEffect,
} from "react";

import {
  X,

} from "lucide-react";
import axios from "axios";
import { OFFER_PLANS } from "../../api/OffersApi";

// Each choice sets the two backend fields together.
const REWARDS = [
  ["DISCOUNT|PERCENTAGE", "Percent off the price (%)"],
  ["DISCOUNT|FLAT", "Rupees off the price (₹)"],
  ["BONUS_COINS|BONUS_COINS", "Extra coins"],
  ["CASHBACK|PERCENTAGE", "Cashback as coins (%)"],
];

const toInput = (value) => {
  if (!value) return "";
  const d = new Date(value);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const AddOffers = ({
  offer,
  onClose,
  onSubmit,
  loading = false,
}) => {
  const isEdit = Boolean(offer);
  const [formData, setFormData] = useState(() => ({
    name: offer?.name ?? "",
    description: offer?.description ?? "",
    offerType: offer?.offerType ?? "DISCOUNT",
    discountType: offer?.discountType ?? "PERCENTAGE",
    discountValue: offer?.discountValue ?? "",
    couponCode: offer?.couponCode ?? "",
    applicableToAll: offer?.applicableToAll ?? true,
    applicablePlanIds: offer?.applicablePlanIds ?? [],
    minPurchaseAmount: offer?.minPurchaseAmount ?? "",
    maxRedemptions: offer?.maxRedemptions ?? "",
    maxRedemptionsPerUser: offer?.maxRedemptionsPerUser ?? 1,
    status: "ACTIVE",
    startAt: toInput(offer?.startAt),
    endAt: toInput(offer?.endAt),
    banner: null,
  }));

  const [plans, setPlans] = useState([]);
  const [planError, setPlanError] = useState("");

  useEffect(() => {
    axios
      .get(OFFER_PLANS, { params: { limit: 100 } })
      .then((res) => setPlans(res.data?.data?.plans ?? []))
      .catch(() => setPlanError("Unable to load recharge plans"));
  }, []);

  const togglePlan = (id) =>
    setFormData((prev) => ({
      ...prev,
      applicablePlanIds: prev.applicablePlanIds.includes(id)
        ? prev.applicablePlanIds.filter((x) => x !== id)
        : [...prev.applicablePlanIds, id],
    }));


  const handleChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  const validate = () => {
    const f = formData;
    const value = Number(f.discountValue);
    const code = f.couponCode.trim();
    if (f.name.trim().length < 2) return "Offer name needs at least 2 characters";
    if (code.length < 3 || code.length > 30) return "Coupon code must be 3 to 30 characters";
    if (!(value > 0)) return "Discount value must be greater than 0";
    if (f.discountType === "PERCENTAGE" && value > 100) return "Percentage cannot exceed 100";
    if (f.discountType === "MULTIPLIER" && value <= 1) return "Multiplier must be greater than 1";
    if (f.minPurchaseAmount !== "" && Number(f.minPurchaseAmount) < 0) return "Minimum purchase cannot be negative";
    for (const key of ["maxRedemptions", "maxRedemptionsPerUser"]) {
      if (f[key] !== "" && !(Number.isInteger(Number(f[key])) && Number(f[key]) >= 1))
        return "Redemption limits must be whole numbers, 1 or more";
    }
    if (f.startAt && f.endAt && new Date(f.endAt) < new Date(f.startAt)) return "End date must be after start date";
    if (!f.applicableToAll && f.applicablePlanIds.length === 0) return "Select at least one recharge plan";
    return null;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      alert(problem);
      return;
    }

    const f = formData;
    const values = {
      name: f.name.trim(),
      description: f.description.trim(),
      offerType: f.offerType,
      discountType: f.discountType,
      discountValue: f.discountValue,
      couponCode: f.couponCode.trim().toUpperCase(),
      applicableToAll: f.applicableToAll,
      minPurchaseAmount: f.minPurchaseAmount,
      maxRedemptions: f.maxRedemptions,
      maxRedemptionsPerUser: f.maxRedemptionsPerUser,
      startAt: f.startAt ? new Date(f.startAt).toISOString() : "",
      endAt: f.endAt ? new Date(f.endAt).toISOString() : "",
    };
    if (!isEdit) values.status = f.status;
    if (values.maxRedemptionsPerUser === "") delete values.maxRedemptionsPerUser;
    const planIds = f.applicableToAll ? [] : f.applicablePlanIds;

    // Edit without a new banner: JSON, so cleared fields can be sent as null.
    if (isEdit && !f.banner) {
      ["minPurchaseAmount", "maxRedemptions", "startAt", "endAt"].forEach((key) => {
        if (values[key] === "") values[key] = null;
      });
      onSubmit({ ...values, applicablePlanIds: planIds });
      return;
    }

    const data = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      // Create: leave blank optional fields out. Edit: blank means "clear it".
      if (value !== "" || isEdit) data.append(key, String(value));
    });
    planIds.forEach((id, i) => data.append(`applicablePlanIds[${i}]`, id));
    if (f.banner) data.append("banner", f.banner);
    onSubmit(data);
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl">

        {/* HEADER */}

        <div className="sticky top-0 z-10 bg-white flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              {isEdit ? "Edit Offer" : "Add Offer"}
            </h2>

            <p className="text-xs text-slate-400 mt-1">
               {isEdit ? "Update recharge offer details" : "Create a new recharge offer"}
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={
            handleSubmit
          }
          className="p-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* NAME */}

            <div>
              <label className="text-xs font-medium text-slate-600">
                Offer Name *
              </label>

              <input
                type="text"
                name="name"
                value={
                  formData.name
                }
                onChange={
                  handleChange
                }
                placeholder="Festival Sale 2024"
                className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* COUPON */}

            <div>
              <label className="text-xs font-medium text-slate-600">
                Coupon Code
              </label>

              <input
                type="text"
                name="couponCode"
                value={
                  formData.couponCode
                }
                onChange={
                  handleChange
                }
                placeholder="FEST50"
                className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* OFFER TYPE */}

            <div>
              <label className="text-xs font-medium text-slate-600">What the customer gets</label>
              <select
                value={`${formData.offerType}|${formData.discountType}`}
                onChange={(e) => {
                  const [offerType, discountType] = e.target.value.split("|");
                  setFormData((prev) => ({ ...prev, offerType, discountType }));
                }}
                className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              >
                {!REWARDS.some(([value]) => value === `${formData.offerType}|${formData.discountType}`) && (
                  <option value={`${formData.offerType}|${formData.discountType}`}>Keep current rule</option>
                )}
                {REWARDS.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            {/* DISCOUNT TYPE */}

            

            {/* DISCOUNT VALUE */}

            <div>
              <label className="text-xs font-medium text-slate-600">
                Discount Value *
              </label>

              <input
                type="number"
                name="discountValue"
                value={
                  formData.discountValue
                }
                onChange={
                  handleChange
                }
                placeholder="50"
                min="0"
                className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* MIN PURCHASE */}

            <div>
              <label className="text-xs font-medium text-slate-600">
                Minimum Purchase
                Amount
              </label>

              <input
                type="number"
                name="minPurchaseAmount"
                value={
                  formData.minPurchaseAmount
                }
                onChange={
                  handleChange
                }
                placeholder="99"
                min="0"
                className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* MAX REDEMPTIONS */}

            <div>
              <label className="text-xs font-medium text-slate-600">
                Max Redemptions
              </label>

              <input
                type="number"
                name="maxRedemptions"
                value={
                  formData.maxRedemptions
                }
                onChange={
                  handleChange
                }
                placeholder="5000"
                min="0"
                className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* MAX PER USER */}

            <div>
              <label className="text-xs font-medium text-slate-600">
                Max Redemptions
                Per User
              </label>

              <input
                type="number"
                name="maxRedemptionsPerUser"
                value={
                  formData.maxRedemptionsPerUser
                }
                onChange={
                  handleChange
                }
                placeholder="1"
                min="0"
                className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* START */}

            <div>
              <label className="text-xs font-medium text-slate-600">
                Start Date & Time
              </label>

              <input
                type="datetime-local"
                name="startAt"
                value={
                  formData.startAt
                }
                onChange={
                  handleChange
                }
                className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* END */}

            <div>
              <label className="text-xs font-medium text-slate-600">
                End Date & Time
              </label>

              <input
                type="datetime-local"
                name="endAt"
                value={
                  formData.endAt
                }
                onChange={
                  handleChange
                }
                className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* DESCRIPTION */}

            <div className="md:col-span-2">
              <label className="text-xs font-medium text-slate-600">
                Description
              </label>

              <textarea
                name="description"
                value={
                  formData.description
                }
                onChange={
                  handleChange
                }
                rows={3}
                placeholder="Get 50% extra coins on every recharge."
                className="mt-1.5 w-full resize-none border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* APPLICABLE TO ALL */}

            <div className="md:col-span-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="applicableToAll"
                  checked={
                    formData.applicableToAll
                  }
                  onChange={
                    handleChange
                  }
                  className="w-4 h-4 accent-indigo-600"
                />

                <div>
                  <p className="text-sm font-medium text-slate-700">
                    Applicable to all recharge plans
                  </p>

                  <p className="text-xs text-slate-400">
                    Untick to choose specific plans.
                  </p>
                </div>
              </label>
            </div>

            {!formData.applicableToAll && (
              <div className="md:col-span-2 max-h-40 overflow-y-auto rounded-lg border border-slate-200 p-3">
                {planError && <p className="text-xs text-red-600">{planError}</p>}
                {!planError && plans.length === 0 && <p className="text-xs text-slate-400">No recharge plans found</p>}
                {plans.map((plan) => (
                  <label key={plan.id} className="flex items-center gap-2 py-1 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.applicablePlanIds.includes(plan.id)}
                      onChange={() => togglePlan(plan.id)}
                      className="w-4 h-4 accent-indigo-600"
                    />
                    {plan.name || plan.planName || `Plan #${plan.id}`}
                  </label>
                ))}
              </div>
            )}

            {!isEdit && (
              <div>
                <label className="text-xs font-medium text-slate-600">Initial Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="ACTIVE">Active (scheduled if start is in the future)</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </div>
            )}

          </div>

          {/* BUTTONS */}

          <div className="flex items-center justify-end gap-3 mt-7 pt-5 border-t border-slate-100">
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="px-5 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading
                ? "Saving..."
                : isEdit ? "Update Offer" : "Save Offer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddOffers;