import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CheckCircle2, X, AlertCircle } from "lucide-react";

import {
  faqCategoryAddRequest,
  faqCategoryAddReset,
} from "../../Features/FAQS/FaqAction";

const initialForm = {
  name: "",
  description: "",
  sortOrder: 1,
  status: "active",
};

const FaqCategoriesAddfrom = ({
  isOpen,
  onClose,
  onSaved,
}) => {
  const dispatch = useDispatch();

  const {
    categoryAddLoading,
    categoryAddSuccess,
    categoryAddError,
    categoryAddMessage,
    categoryAddResult,
  } = useSelector((state) => state.faq);

  const [formData, setFormData] = useState(initialForm);
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData({ ...initialForm });
      setShowAlert(false);
      dispatch(faqCategoryAddReset());
    }
  }, [isOpen, dispatch]);

  useEffect(() => {
    if (
      isOpen &&
      (categoryAddSuccess || categoryAddError)
    ) {
      setShowAlert(true);
    }
  }, [
    isOpen,
    categoryAddSuccess,
    categoryAddError,
  ]);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (categoryAddLoading || showAlert) return;

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      sortOrder: Number(formData.sortOrder),
      status: formData.status,
    };

    if (
      !payload.name ||
      !payload.description ||
      !Number.isInteger(payload.sortOrder) ||
      payload.sortOrder < 1 ||
      !payload.status
    ) {
      window.alert("Please enter valid category details.");
      return;
    }

    dispatch(faqCategoryAddRequest(payload));
  };

  const handleClose = () => {
    if (categoryAddLoading || showAlert) return;

    dispatch(faqCategoryAddReset());
    onClose();
  };

  const handleAlertOk = () => {
    const wasSuccessful = categoryAddSuccess;
    const savedCategory = categoryAddResult;

    setShowAlert(false);
    dispatch(faqCategoryAddReset());

    if (wasSuccessful) {
      setFormData({ ...initialForm });

      if (onSaved) {
        onSaved(savedCategory);
      } else {
        onClose();
      }
    }
    // If POST failed, leave the form open for retry.
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-category-title"
        className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl"
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div>
            <h2
              id="add-category-title"
              className="text-lg font-semibold text-gray-900"
            >
              Add FAQ Category
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Create a new Help Center category
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={categoryAddLoading}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
            aria-label="Close category form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 px-6 py-5">
            <div>
              <label
                htmlFor="category-name"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Category Name
                <span className="ml-1 text-red-500">*</span>
              </label>

              <input
                id="category-name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Payments & Coins"
                required
                maxLength={150}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="category-description"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Description
                <span className="ml-1 text-red-500">*</span>
              </label>

              <textarea
                id="category-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="e.g. Buying Coins, refunds, failed Payments"
                rows={4}
                required
                className={`${inputClass} resize-none`}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="category-sort-order"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Sort Order
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <input
                  id="category-sort-order"
                  name="sortOrder"
                  type="number"
                  min="1"
                  step="1"
                  value={formData.sortOrder}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="category-status"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Status
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <select
                  id="category-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <div className="flex justify-end gap-3 border-t border-gray-100 px-6 py-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={categoryAddLoading}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={categoryAddLoading || showAlert}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {categoryAddLoading
                ? "Saving..."
                : "Save Category"}
            </button>
          </div>
        </form>
      </div>

      {/* BACKEND RESPONSE ALERT */}
      {showAlert && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="category-alert-title"
            className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-2xl"
          >
            <div
              className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
                categoryAddSuccess
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {categoryAddSuccess ? (
                <CheckCircle2 className="h-7 w-7" />
              ) : (
                <AlertCircle className="h-7 w-7" />
              )}
            </div>

            <h3
              id="category-alert-title"
              className="mt-4 text-lg font-semibold text-gray-900"
            >
              {categoryAddSuccess ? "Success" : "Error"}
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              {categoryAddSuccess
                ? categoryAddMessage ||
                  "FAQ category added successfully"
                : categoryAddError ||
                  "Failed to add FAQ category"}
            </p>

            <button
              type="button"
              onClick={handleAlertOk}
              className="mt-5 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FaqCategoriesAddfrom;