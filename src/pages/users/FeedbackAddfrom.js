import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Send } from "lucide-react";

import {
  feedbackCreateRequest,
  feedbackClearError,
  feedbackClearSuccess,
} from "../../Features/Feedback/FeedbackAction";

const INITIAL_FORM = {
  userId: "",
  type: "bug",
  subject: "",
  message: "",
  category: "",
  rating: 3,
};

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500";

const FeedbackAddfrom = ({ onClose }) => {
  const dispatch = useDispatch();

  const {
    actionLoading = false,
    success = null,
    error = null,
  } = useSelector((state) => state.feedback ?? {});

  const [formData, setFormData] = useState(INITIAL_FORM);

  useEffect(() => {
    if (success === "created") {
      dispatch(feedbackClearSuccess());
      setFormData(INITIAL_FORM);
      onClose?.();
    }
  }, [success, dispatch, onClose]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (actionLoading) return;

    dispatch(feedbackClearError());
    dispatch(feedbackClearSuccess());

    const payload = {
      userId: Number(formData.userId),
      type: formData.type,
      subject: formData.subject.trim(),
      message: formData.message.trim(),
      category: formData.category.trim(),
      rating: Number(formData.rating),
    };

    dispatch(feedbackCreateRequest(payload));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !actionLoading
        ) {
          onClose?.();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add Feedback"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Add Feedback
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Enter feedback details
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={actionLoading}
            aria-label="Close"
            className="rounded-lg p-2 hover:bg-gray-100 disabled:opacity-50"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="feedback-user-id"
              className="text-xs font-semibold text-gray-700"
            >
              User ID
            </label>
            <input
              id="feedback-user-id"
              name="userId"
              type="number"
              min="1"
              required
              value={formData.userId}
              onChange={handleChange}
              placeholder="Enter User ID"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="feedback-type"
              className="text-xs font-semibold text-gray-700"
            >
              Feedback Type
            </label>
            <select
              id="feedback-type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="bug">Bug</option>
              <option value="feature">Feature</option>
              <option value="complaint">Complaint</option>
              <option value="ui/ux">UI/UX</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="feedback-subject"
              className="text-xs font-semibold text-gray-700"
            >
              Subject
            </label>
            <input
              id="feedback-subject"
              name="subject"
              type="text"
              required
              value={formData.subject}
              onChange={handleChange}
              placeholder="Enter feedback subject"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="feedback-category"
              className="text-xs font-semibold text-gray-700"
            >
              Category
            </label>
            <input
              id="feedback-category"
              name="category"
              type="text"
              required
              value={formData.category}
              onChange={handleChange}
              placeholder="Example: App Performance"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="feedback-message"
              className="text-xs font-semibold text-gray-700"
            >
              Message
            </label>
            <textarea
              id="feedback-message"
              name="message"
              rows={4}
              required
              value={formData.message}
              onChange={handleChange}
              placeholder="Enter feedback message"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="feedback-rating"
              className="text-xs font-semibold text-gray-700"
            >
              Rating
            </label>
            <select
              id="feedback-rating"
              name="rating"
              value={formData.rating}
              onChange={handleChange}
              className={inputClass}
            >
              {[1, 2, 3, 4, 5].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} Star{rating > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={actionLoading}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={actionLoading}
              className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {actionLoading
                ? "Saving..."
                : "Create Feedback"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FeedbackAddfrom;