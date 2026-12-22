
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  faqEditRequest,
  faqEditReset,
} from "../../Features/FAQS/FaqAction";

const FaqEdit = ({
  isOpen,
  faq,
  onClose,
  onSaved,
}) => {
  const dispatch = useDispatch();

  const {
    editLoading,
    editSuccess,
    editError,
    editMessage,
  } = useSelector((state) => state.faq);

  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState("draft");

  // LOAD SELECTED FAQ INTO FORM
  useEffect(() => {
    if (!isOpen || !faq) return;

    setAnswer(
      typeof faq.answer === "string"
        ? faq.answer
        : ""
    );

    setStatus(
      String(faq.status || "draft").toLowerCase()
    );

    dispatch(faqEditReset());
  }, [isOpen, faq, dispatch]);

  if (!isOpen || !faq) {
    return null;
  }

  // SUBMIT EDIT API
  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      editLoading ||
      editSuccess ||
      !answer.trim() ||
      !faq.publicId
    ) {
      return;
    }

    dispatch(
      faqEditRequest({
        publicId: faq.publicId,
        data: {
          answer: answer.trim(),
          status,
        },
      })
    );
  };

  // BACKEND ALERT OK BUTTON
  const handleAlertOk = () => {
    if (editSuccess) {
      dispatch(faqEditReset());
      onSaved?.();
    } else {
      dispatch(faqEditReset());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">

      <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">

        {/* HEADER */}
        <div className="mb-5 flex items-center justify-between">

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Edit FAQ
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              {faq.question}
            </p>
          </div>

          <button
            type="button"
            disabled={editLoading || editSuccess}
            onClick={onClose}
            aria-label="Close edit form"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>

        </div>

        {/* EDIT FORM */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          <div>
            <label
              htmlFor="faq-edit-answer"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Answer
            </label>

            <textarea
              id="faq-edit-answer"
              rows={6}
              required
              value={answer}
              onChange={(event) =>
                setAnswer(event.target.value)
              }
              className="w-full resize-y rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="faq-edit-status"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Status
            </label>

            <select
              id="faq-edit-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value)
              }
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="published">
                Published
              </option>

              <option value="draft">
                Draft
              </option>
            </select>
          </div>

          {/* BUTTONS */}
          <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">

            <button
              type="button"
              disabled={editLoading || editSuccess}
              onClick={onClose}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                editLoading ||
                editSuccess ||
                !answer.trim() ||
                !faq.publicId
              }
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {editLoading
                ? "Saving..."
                : "Save Changes"}
            </button>

          </div>

        </form>
      </div>

      {/* BACKEND SUCCESS / ERROR ALERT */}
      {(editSuccess || editError) && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">

          <div
            role="alertdialog"
            aria-modal="true"
            className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-xl"
          >

            {editSuccess ? (
              <CheckCircle2 className="mx-auto mb-3 h-11 w-11 text-emerald-500" />
            ) : (
              <AlertCircle className="mx-auto mb-3 h-11 w-11 text-red-500" />
            )}

            <h3 className="text-base font-semibold text-gray-900">
              {editSuccess ? "Success" : "Error"}
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              {editSuccess
                ? editMessage ||
                  "FAQ updated successfully"
                : String(editError)}
            </p>

            <button
              type="button"
              onClick={handleAlertOk}
              className="mt-5 rounded-lg bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              OK
            </button>

          </div>
        </div>
      )}

    </div>
  );
};

export default FaqEdit;
