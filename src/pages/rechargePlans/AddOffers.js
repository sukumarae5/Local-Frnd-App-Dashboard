import React, {
  useState,
} from "react";

import {
  X,
  Upload,
} from "lucide-react";

const AddOffers = ({
  onClose,
  onSubmit,
  loading = false,
}) => {
  const [formData, setFormData] =
    useState({
      name: "",
      description: "",
      offerType: "FLASH_SALE",
      discountType:
        "PERCENTAGE",
      discountValue: "",
      couponCode: "",
      applicableToAll: true,
      minPurchaseAmount: "",
      maxRedemptions: "",
      maxRedemptionsPerUser:
        "",
      startAt: "",
      endAt: "",
      banner: null,
    });

  const [preview, setPreview] =
    useState(null);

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

  const handleBannerChange = (
    e
  ) => {
    const file =
      e.target.files?.[0];

    if (!file) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      banner: file,
    }));

    setPreview(
      URL.createObjectURL(file)
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert(
        "Please enter offer name"
      );
      return;
    }

    if (
      !formData.description.trim()
    ) {
      alert(
        "Please enter description"
      );
      return;
    }

    if (
      !formData.discountValue
    ) {
      alert(
        "Please enter discount value"
      );
      return;
    }

    if (!formData.startAt) {
      alert(
        "Please select start date"
      );
      return;
    }

    if (!formData.endAt) {
      alert(
        "Please select end date"
      );
      return;
    }

    const data =
      new FormData();

    data.append(
      "name",
      formData.name
    );

    data.append(
      "description",
      formData.description
    );

    data.append(
      "offerType",
      formData.offerType
    );

    data.append(
      "discountType",
      formData.discountType
    );

    data.append(
      "discountValue",
      formData.discountValue
    );

    data.append(
      "couponCode",
      formData.couponCode
    );

    data.append(
      "applicableToAll",
      String(
        formData.applicableToAll
      )
    );

    data.append(
      "minPurchaseAmount",
      formData.minPurchaseAmount
    );

    data.append(
      "maxRedemptions",
      formData.maxRedemptions
    );

    data.append(
      "maxRedemptionsPerUser",
      formData.maxRedemptionsPerUser
    );

    data.append(
      "startAt",
      new Date(
        formData.startAt
      ).toISOString()
    );

    data.append(
      "endAt",
      new Date(
        formData.endAt
      ).toISOString()
    );

    if (formData.banner) {
      data.append(
        "banner",
        formData.banner
      );
    }

    console.log(
      "ADD OFFER FORM DATA:"
    );

    for (
      const [key, value]
      of data.entries()
    ) {
      console.log(
        key,
        value
      );
    }

    onSubmit(data);
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl">

        {/* HEADER */}

        <div className="sticky top-0 z-10 bg-white flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Add Offer
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              Create a new
              recharge offer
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
              <label className="text-xs font-medium text-slate-600">
                Offer Type
              </label>

              <select
                name="offerType"
                value={
                  formData.offerType
                }
                onChange={
                  handleChange
                }
                className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:border-indigo-500"
              >
                <option value="FLASH_SALE">
                  Flash Sale
                </option>

                <option value="BONUS_COINS">
                  Bonus Coins
                </option>

                <option value="CASHBACK">
                  Cashback
                </option>
              </select>
            </div>

            {/* DISCOUNT TYPE */}

            <div>
              <label className="text-xs font-medium text-slate-600">
                Discount Type
              </label>

              <select
                name="discountType"
                value={
                  formData.discountType
                }
                onChange={
                  handleChange
                }
                className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:border-indigo-500"
              >
                <option value="PERCENTAGE">
                  Percentage
                </option>

                <option value="FLAT">
                  Flat
                </option>

                <option value="MULTIPLIER">
                  Multiplier
                </option>
              </select>
            </div>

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
                Start Date & Time *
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
                End Date & Time *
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
                Description *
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
                    Applicable to
                    all users
                  </p>

                  <p className="text-xs text-slate-400">
                    Make this offer
                    available to all
                    eligible users.
                  </p>
                </div>
              </label>
            </div>

            {/* BANNER */}

            <div className="md:col-span-2">
              <label className="text-xs font-medium text-slate-600">
                Offer Banner
              </label>

              <label className="mt-1.5 border-2 border-dashed border-slate-200 rounded-xl min-h-[120px] flex items-center justify-center cursor-pointer hover:border-indigo-300 transition overflow-hidden">
                {preview ? (
                  <img
                    src={preview}
                    alt="Offer banner preview"
                    className="w-full h-40 object-cover"
                  />
                ) : (
                  <div className="text-center py-6">
                    <Upload
                      size={24}
                      className="mx-auto text-slate-300"
                    />

                    <p className="text-sm text-slate-500 mt-2">
                      Upload offer
                      banner
                    </p>

                    <p className="text-xs text-slate-300 mt-1">
                      PNG, JPG or
                      WEBP
                    </p>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={
                    handleBannerChange
                  }
                  className="hidden"
                />
              </label>
            </div>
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
                : "Save Offer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddOffers;