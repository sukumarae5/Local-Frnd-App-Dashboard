import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, X } from "lucide-react";

import {
  faqAddRequest,
  faqAddReset,
  faqFetchRequest,
} from "../../Features/FAQS/FaqAction";

const initialForm = {
  categoryPublicId: "",
  question: "",
  answer: "",
  language: "en",
  sortOrder: 1,
  status: "published",
};

const FaqAddfrom = ({
  isOpen,
  onClose,
  onSaved,
  categoryOptions = [],
}) => {
  const dispatch = useDispatch();

  const {
    addLoading,
    addSuccess,
    addError,
    addMessage,
  } = useSelector((state) => state.faq);

  const [formData, setFormData] = useState(initialForm);
  const [showAlert, setShowAlert] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({ ...initialForm });
      setShowAlert(false);
      dispatch(faqAddReset());
    }
  }, [isOpen, dispatch]);

  // Show backend response after POST finishes
  useEffect(() => {
    if (isOpen && (addSuccess || addError)) {
      setShowAlert(true);
    }
  }, [isOpen, addSuccess, addError]);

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

    if (addLoading) return;

    const payload = {
      categoryPublicId: formData.categoryPublicId.trim(),
      question: formData.question.trim(),
      answer: formData.answer.trim(),
      language: formData.language,
      sortOrder: Number(formData.sortOrder),
      status: formData.status,
    };

    if (
      !payload.categoryPublicId ||
      !payload.question ||
      !payload.answer ||
      !payload.language ||
      !payload.status ||
      !Number.isInteger(payload.sortOrder) ||
      payload.sortOrder < 1
    ) {
      window.alert("Please enter all required FAQ details.");
      return;
    }

    dispatch(faqAddRequest(payload));
  };

  const handleAlertOk = () => {
    setShowAlert(false);

    if (addSuccess) {
      // Only refresh after successful POST
      // and after the user clicks OK.
      dispatch(faqFetchRequest());

      dispatch(faqAddReset());

      setFormData({ ...initialForm });

      if (onSaved) {
        onSaved();
      } else {
        onClose();
      }
    } else {
      // Keep the form open on failure
      // so the user can correct and retry.
      dispatch(faqAddReset());
    }
  };

  const handleClose = () => {
    if (addLoading) return;

    dispatch(faqAddReset());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      {/* ADD FAQ MODAL */}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-faq-heading"
        className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl"
      >
        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div>
            <h2
              id="add-faq-heading"
              className="text-lg font-semibold text-gray-900"
            >
              Add New FAQ
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Create a new frequently asked question
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={addLoading}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
            aria-label="Close Add FAQ"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* FORM */}

        <form onSubmit={handleSubmit}>
          <div className="max-h-[65vh] space-y-4 overflow-y-auto px-6 py-5">

            {/* CATEGORY PUBLIC ID */}

            <div>
              <label
                htmlFor="faq-category"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Category Public ID
                <span className="ml-1 text-red-500">*</span>
              </label>

              {categoryOptions.length > 0 ? (
                <select
                  id="faq-category"
                  name="categoryPublicId"
                  value={formData.categoryPublicId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="">
                    Select category
                  </option>

                  {categoryOptions.map((category) => (
                    <option
                      key={category.publicId}
                      value={category.publicId}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="faq-category"
                  type="text"
                  name="categoryPublicId"
                  value={formData.categoryPublicId}
                  onChange={handleChange}
                  placeholder="Enter category UUID"
                  required
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              )}
            </div>

            {/* QUESTION */}

            <div>
              <label
                htmlFor="faq-question"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Question
                <span className="ml-1 text-red-500">*</span>
              </label>

              <input
                id="faq-question"
                type="text"
                name="question"
                value={formData.question}
                onChange={handleChange}
                placeholder="Enter FAQ question"
                required
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* ANSWER */}

            <div>
              <label
                htmlFor="faq-answer"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Answer
                <span className="ml-1 text-red-500">*</span>
              </label>

              <textarea
                id="faq-answer"
                name="answer"
                value={formData.answer}
                onChange={handleChange}
                placeholder="Enter FAQ answer"
                rows={4}
                required
                className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* LANGUAGE AND SORT ORDER */}

            <div className="grid grid-cols-2 gap-4">

              <div>
                <label
                  htmlFor="faq-language"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Language
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <select
                  id="faq-language"
                  name="language"
                  value={formData.language}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                  <option value="te">Telugu</option>
                  <option value="ta">Tamil</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="faq-sort-order"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Sort Order
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <input
                  id="faq-sort-order"
                  type="number"
                  name="sortOrder"
                  min="1"
                  step="1"
                  value={formData.sortOrder}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* STATUS */}

            <div>
              <label
                htmlFor="faq-status"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Status
                <span className="ml-1 text-red-500">*</span>
              </label>

              <select
                id="faq-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              >
                <option value="published">
                  Published
                </option>

                <option value="draft">
                  Draft
                </option>
              </select>
            </div>
          </div>

          {/* FOOTER */}

          <div className="flex justify-end gap-3 border-t border-gray-100 px-6 py-4">

            <button
              type="button"
              onClick={handleClose}
              disabled={addLoading}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={addLoading || showAlert}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />

              {addLoading ? "Saving..." : "Save FAQ"}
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
            aria-labelledby="faq-alert-title"
            className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-2xl"
          >
            <div
              className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
                addSuccess
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {addSuccess ? (
                <CheckSuccessIcon />
              ) : (
                <X className="h-6 w-6" />
              )}
            </div>

            <h3
              id="faq-alert-title"
              className="mt-4 text-lg font-semibold text-gray-900"
            >
              {addSuccess ? "Success" : "Error"}
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              {addSuccess
                ? addMessage || "FAQ added successfully"
                : addError || "Failed to add FAQ"}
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

// SUCCESS ICON
const CheckSuccessIcon = () => (
  <svg
    className="h-6 w-6"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export default FaqAddfrom;