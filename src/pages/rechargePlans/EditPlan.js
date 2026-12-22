import React, {
  useEffect,
  useState,
} from "react";

import {
  X,
  Upload,
  Save,
} from "lucide-react";

const EditPlan = ({
  isOpen,
  plan,
  onClose,
  onSave,
  loading = false,
  error = null,
}) => {
  const [formData, setFormData] =
    useState({
      displayName: "",
      originalPrice: "",
      discountPercent: "",
      displayPriority: "",
      icon: null,
      banner: null,
    });

  /* =========================
     SET EXISTING PLAN DATA
  ========================= */

  useEffect(() => {
    if (!plan || !isOpen) {
      return;
    }

    setFormData({
      displayName:
        plan.displayName ??
        plan.name ??
        "",

      originalPrice:
        plan.originalPrice ??
        plan.price ??
        "",

      discountPercent:
        plan.discountPercent ??
        "",

      displayPriority:
        plan.displayPriority ??
        "",

      icon: null,
      banner: null,
    });
  }, [plan, isOpen]);

  /* =========================
     CHANGE
  ========================= */

  const handleChange = (e) => {
    const {
      name,
      value,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =========================
     FILE CHANGE
  ========================= */

  const handleFileChange = (e) => {
    const {
      name,
      files,
    } = e.target;

    if (!files?.length) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: files[0],
    }));
  };

  /* =========================
     SUBMIT
  ========================= */

  const handleSubmit = (e) => {
    e.preventDefault();

    const data =
      new FormData();

    data.append(
      "displayName",
      formData.displayName
    );

    data.append(
      "originalPrice",
      formData.originalPrice
    );

    data.append(
      "discountPercent",
      formData.discountPercent
    );

    data.append(
      "displayPriority",
      formData.displayPriority
    );

    /*
      Only send files when
      user selects new files.
    */

    if (formData.icon) {
      data.append(
        "icon",
        formData.icon
      );
    }

    if (formData.banner) {
      data.append(
        "banner",
        formData.banner
      );
    }

    onSave(data);
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="
        fixed inset-0 z-[9999]
        flex items-center justify-center
        bg-black/40
        p-4
      "
      onClick={
        loading ? undefined : onClose
      }
    >
      <div
        className="
          w-full max-w-2xl
          overflow-hidden
          rounded-2xl
          bg-white
          shadow-2xl
        "
        onClick={(e) =>
          e.stopPropagation()
        }
      >
        {/* HEADER */}

        <div
          className="
            flex items-center
            justify-between
            border-b
            border-gray-100
            px-6 py-4
          "
        >
          <div>
            <h2
              className="
                text-lg
                font-semibold
                text-gray-800
              "
            >
              Edit Plan
            </h2>

            <p
              className="
                mt-0.5
                text-xs
                text-gray-400
              "
            >
              Update plan information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="
              flex h-9 w-9
              items-center
              justify-center
              rounded-xl
              text-gray-400
              transition
              hover:bg-gray-100
              hover:text-gray-700
              disabled:cursor-not-allowed
            "
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="p-6"
        >
          <div
            className="
              grid
              grid-cols-1
              gap-5
              sm:grid-cols-2
            "
          >
            {/* DISPLAY NAME */}

            <div className="sm:col-span-2">
              <label
                className="
                  mb-1.5 block
                  text-sm
                  font-medium
                  text-gray-700
                "
              >
                Display Name
              </label>

              <input
                type="text"
                name="displayName"
                value={
                  formData.displayName
                }
                onChange={handleChange}
                required
                placeholder="Enter plan name"
                className="
                  w-full rounded-xl
                  border border-gray-200
                  px-3.5 py-2.5
                  text-sm
                  text-gray-700
                  outline-none
                  transition
                  focus:border-indigo-500
                  focus:ring-2
                  focus:ring-indigo-100
                "
              />
            </div>

            {/* ORIGINAL PRICE */}

            <div>
              <label
                className="
                  mb-1.5 block
                  text-sm
                  font-medium
                  text-gray-700
                "
              >
                Original Price
              </label>

              <input
                type="number"
                name="originalPrice"
                value={
                  formData.originalPrice
                }
                onChange={handleChange}
                required
                min="0"
                placeholder="599"
                className="
                  w-full rounded-xl
                  border border-gray-200
                  px-3.5 py-2.5
                  text-sm
                  outline-none
                  transition
                  focus:border-indigo-500
                  focus:ring-2
                  focus:ring-indigo-100
                "
              />
            </div>

            {/* DISCOUNT */}

            <div>
              <label
                className="
                  mb-1.5 block
                  text-sm
                  font-medium
                  text-gray-700
                "
              >
                Discount Percent
              </label>

              <input
                type="number"
                name="discountPercent"
                value={
                  formData.discountPercent
                }
                onChange={handleChange}
                min="0"
                max="100"
                placeholder="20"
                className="
                  w-full rounded-xl
                  border border-gray-200
                  px-3.5 py-2.5
                  text-sm
                  outline-none
                  transition
                  focus:border-indigo-500
                  focus:ring-2
                  focus:ring-indigo-100
                "
              />
            </div>

            {/* PRIORITY */}

            <div className="sm:col-span-2">
              <label
                className="
                  mb-1.5 block
                  text-sm
                  font-medium
                  text-gray-700
                "
              >
                Display Priority
              </label>

              <input
                type="number"
                name="displayPriority"
                value={
                  formData.displayPriority
                }
                onChange={handleChange}
                min="0"
                placeholder="1"
                className="
                  w-full rounded-xl
                  border border-gray-200
                  px-3.5 py-2.5
                  text-sm
                  outline-none
                  transition
                  focus:border-indigo-500
                  focus:ring-2
                  focus:ring-indigo-100
                "
              />
            </div>

            {/* ICON */}

            <div>
              <label
                className="
                  mb-1.5 block
                  text-sm
                  font-medium
                  text-gray-700
                "
              >
                Icon
              </label>

              <label
                className="
                  flex min-h-[100px]
                  cursor-pointer
                  flex-col
                  items-center
                  justify-center
                  rounded-xl
                  border-2
                  border-dashed
                  border-gray-200
                  bg-gray-50
                  px-3
                  text-center
                  transition
                  hover:border-indigo-300
                  hover:bg-indigo-50/40
                "
              >
                <Upload
                  className="
                    mb-2 h-5 w-5
                    text-gray-400
                  "
                />

                <span
                  className="
                    text-xs
                    font-medium
                    text-gray-600
                  "
                >
                  {formData.icon
                    ? formData.icon.name
                    : "Choose new icon"}
                </span>

                <input
                  type="file"
                  name="icon"
                  accept="image/*"
                  onChange={
                    handleFileChange
                  }
                  className="hidden"
                />
              </label>
            </div>

            {/* BANNER */}

            <div>
              <label
                className="
                  mb-1.5 block
                  text-sm
                  font-medium
                  text-gray-700
                "
              >
                Banner
              </label>

              <label
                className="
                  flex min-h-[100px]
                  cursor-pointer
                  flex-col
                  items-center
                  justify-center
                  rounded-xl
                  border-2
                  border-dashed
                  border-gray-200
                  bg-gray-50
                  px-3
                  text-center
                  transition
                  hover:border-indigo-300
                  hover:bg-indigo-50/40
                "
              >
                <Upload
                  className="
                    mb-2 h-5 w-5
                    text-gray-400
                  "
                />

                <span
                  className="
                    text-xs
                    font-medium
                    text-gray-600
                  "
                >
                  {formData.banner
                    ? formData.banner.name
                    : "Choose new banner"}
                </span>

                <input
                  type="file"
                  name="banner"
                  accept="image/*"
                  onChange={
                    handleFileChange
                  }
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* ERROR */}

          {error && (
            <div
              className="
                mt-5 rounded-xl
                border border-red-100
                bg-red-50
                px-4 py-3
                text-sm
                text-red-600
              "
            >
              {error}
            </div>
          )}

          {/* BUTTONS */}

          <div
            className="
              mt-6 flex
              justify-end gap-3
              border-t
              border-gray-100
              pt-5
            "
          >
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="
                rounded-xl
                border border-gray-200
                px-5 py-2.5
                text-sm
                font-medium
                text-gray-600
                transition
                hover:bg-gray-50
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="
                flex items-center
                justify-center gap-2
                rounded-xl
                bg-indigo-600
                px-5 py-2.5
                text-sm
                font-medium
                text-white
                transition
                hover:bg-indigo-700
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {loading ? (
                <>
                  <span
                    className="
                      h-4 w-4
                      animate-spin
                      rounded-full
                      border-2
                      border-white/40
                      border-t-white
                    "
                  />

                  Updating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPlan;