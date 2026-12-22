
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Plus, Trash2 } from "lucide-react";

import {
  aboutusEditRequest,
  aboutusEditReset,
} from "../../Features/Aboutus/AboutusAction";

const AboutusEdit = ({
  section,
  selectedHeading,
  sectionName,
  sectionKey,
  sectionSource,
  sectionIndex,
  pageContent = {},
  onClose,
  onSaved,
}) => {
  const dispatch = useDispatch();

  const {
    editLoading,
    editSuccess,
    editResponse,
    editError,
  } = useSelector((state) => state.aboutus || {});

  const [form, setForm] = useState({
    heading: "",
    body: "",
    subheadings: [],
  });

  const [message, setMessage] = useState(null);

  // =====================================
  // LOAD SELECTED SECTION DATA
  // =====================================

  useEffect(() => {
    dispatch(aboutusEditReset());
    setMessage(null);

    setForm({
      heading: section?.heading || "",
      body: section?.body || "",
      subheadings: Array.isArray(section?.subheadings)
        ? section.subheadings.map((item) => ({
            ...item,
            heading: item.heading || "",
            body: item.body || "",
          }))
        : [],
    });
  }, [dispatch, section]);

  // =====================================
  // BACKEND SUCCESS / ERROR
  // =====================================

  useEffect(() => {
    if (editSuccess) {
      setMessage({
        success: true,
        text:
          editResponse?.message ||
          editResponse?.detail ||
          "Section updated successfully",
      });
    } else if (editError) {
      setMessage({
        success: false,
        text: String(editError),
      });
    }
  }, [editSuccess, editResponse, editError]);

  // =====================================
  // UPDATE FORM FIELD
  // =====================================

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // =====================================
  // UPDATE SUBHEADING
  // =====================================

  const updateSubheading = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      subheadings: previous.subheadings.map((sub, i) =>
        i === index
          ? {
              ...sub,
              [field]: value,
            }
          : sub
      ),
    }));
  };

  // =====================================
  // ADD SUBHEADING
  // =====================================

  const addSubheading = () => {
    setForm((previous) => ({
      ...previous,
      subheadings: [
        ...previous.subheadings,
        {
          heading: "",
          body: "",
        },
      ],
    }));
  };

  // =====================================
  // REMOVE SUBHEADING
  // =====================================

  const removeSubheading = (index) => {
    setForm((previous) => ({
      ...previous,
      subheadings: previous.subheadings.filter(
        (_, i) => i !== index
      ),
    }));
  };

  // =====================================
  // SAVE UPDATED DATA TO BACKEND
  // =====================================

  const handleSubmit = (event) => {
    event.preventDefault();

    if (editLoading) return;

    // Original section identifier from GET API
    const originalSectionName =
      sectionName ||
      (sectionSource === "named" ? sectionKey : null) ||
      selectedHeading ||
      section?.heading;

    if (
      !originalSectionName ||
      !String(originalSectionName).trim()
    ) {
      setMessage({
        success: false,
        text: "Original section name is missing",
      });
      return;
    }

    if (!form.heading.trim()) {
      setMessage({
        success: false,
        text: "Heading is required",
      });
      return;
    }

    // UPDATED VALUES ENTERED INTO FORM
    const updatedData = {
      heading: form.heading.trim(),
      body: form.body,
      subheadings: form.subheadings.map((sub) => ({
        heading: (sub.heading || "").trim(),
        body: sub.body || "",
      })),
    };

    // FRONTEND VALIDATION
    const invalidSubheading = updatedData.subheadings.some(
      (sub) => !sub.heading
    );

    if (invalidSubheading) {
      setMessage({
        success: false,
        text: "All subheadings must have a heading",
      });
      return;
    }

    console.log("Original Section Name:", originalSectionName);
    console.log("Updated Form Data:", updatedData);
    console.log("Section Source:", sectionSource);
    console.log("Section Index:", sectionIndex);

    // DISPATCH UPDATED DATA TO REDUX SAGA
    dispatch(
      aboutusEditRequest({
        section_heading: String(originalSectionName).trim(),
        data: updatedData,
      })
    );
  };

  // =====================================
  // HANDLE BACKEND ALERT
  // =====================================

  const handleAlertOK = () => {
    const successful = message?.success;

    setMessage(null);
    dispatch(aboutusEditReset());

    if (successful) {
      onSaved?.();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">

      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Edit About Us"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
      >

        {/* HEADER */}
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            Edit Heading
          </h3>

          <button
            type="button"
            disabled={editLoading}
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* HEADING */}
        <label
          htmlFor="aboutus-edit-heading"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Heading
        </label>

        <input
          id="aboutus-edit-heading"
          type="text"
          required
          maxLength={150}
          value={form.heading}
          onChange={(e) =>
            updateField("heading", e.target.value)
          }
          className="mb-4 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />

        {/* DESCRIPTION */}
        <label
          htmlFor="aboutus-edit-body"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Description
        </label>

        <textarea
          id="aboutus-edit-body"
          rows={3}
          value={form.body}
          onChange={(e) =>
            updateField("body", e.target.value)
          }
          className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />

        {/* SUBHEADINGS */}
        <div className="mt-5 border-t border-gray-100 pt-4">
          <h4 className="mb-3 text-sm font-semibold text-gray-700">
            Subheadings
          </h4>

          <div className="space-y-3">
            {form.subheadings.map((sub, index) => (
              <div
                key={index}
                className="rounded-lg border border-gray-200 bg-gray-50 p-3"
              >
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-semibold text-gray-600">
                    Subheading {index + 1}
                  </p>

                  <button
                    type="button"
                    disabled={editLoading}
                    onClick={() => removeSubheading(index)}
                    className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 disabled:opacity-50"
                  >
                    <Trash2 size={13} />
                    Remove
                  </button>
                </div>

                <input
                  type="text"
                  required
                  maxLength={150}
                  value={sub.heading || ""}
                  onChange={(e) =>
                    updateSubheading(
                      index,
                      "heading",
                      e.target.value
                    )
                  }
                  placeholder="Subheading"
                  className="mb-2 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />

                <textarea
                  rows={2}
                  value={sub.body || ""}
                  onChange={(e) =>
                    updateSubheading(
                      index,
                      "body",
                      e.target.value
                    )
                  }
                  placeholder="Description"
                  className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={editLoading}
            onClick={addSubheading}
            className="mt-3 flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 disabled:opacity-50"
          >
            <Plus size={15} />
            Add Subheading
          </button>
        </div>

        {/* ACTION BUTTONS */}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            disabled={editLoading}
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={editLoading}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {editLoading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      {/* BACKEND SUCCESS / ERROR ALERT */}
      {message && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label={
              message.success ? "Success" : "Error"
            }
            className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-xl"
          >
            <h4
              className={`mb-3 text-lg font-semibold ${
                message.success
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {message.success ? "Success" : "Error"}
            </h4>

            <p className="mb-5 text-sm text-gray-600">
              {message.text}
            </p>

            <button
              type="button"
              onClick={handleAlertOK}
              className="rounded-lg bg-indigo-600 px-8 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AboutusEdit;
