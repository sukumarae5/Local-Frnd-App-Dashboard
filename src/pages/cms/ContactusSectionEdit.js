
import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import { useDispatch, useSelector } from "react-redux";

import {
  X,
  Save,
  Plus,
  Trash2,
} from "lucide-react";

import {
  contactusSectionEditRequest,
  contactusSectionEditReset,
} from "../../Features/Contactus/ContactusAction";

// ========================================
// STYLES
// ========================================

const inputClass =
  "mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-indigo-500";

const labelClass =
  "block text-xs font-semibold text-gray-600";

// ========================================
// SECTION FIELD CONFIGURATION
// ========================================

const sectionFields = {
  heading: [
    {
      key: "heading",
      label: "Page Heading",
    },
  ],

  description: [
    {
      key: "description",
      label: "Page Description",
      multiline: true,
    },
  ],

  email: [
    {
      key: "support",
      label: "Support Email",
      type: "email",
    },
    {
      key: "business",
      label: "Business Email",
      type: "email",
    },
  ],

  phone: [
    {
      key: "number",
      label: "Phone Number",
    },
    {
      key: "hours",
      label: "Working Hours",
    },
  ],

  address: [
    {
      key: "line1",
      label: "Address Line",
    },
    {
      key: "city",
      label: "City",
    },
    {
      key: "state",
      label: "State",
    },
    {
      key: "country",
      label: "Country",
    },
    {
      key: "pincode",
      label: "Pincode",
    },
  ],
};

// ========================================
// CREATE FORM FROM BACKEND DATA
// ========================================

const createSectionForm = (sectionName, record) => {
  const content = record?.content || {};

  const sectionData = content[sectionName];

  if (
    sectionName === "heading" ||
    sectionName === "description"
  ) {
    return {
      [sectionName]: sectionData ?? "",
    };
  }

  if (
    sectionName === "social" ||
    sectionName === "supportTopics"
  ) {
    return Array.isArray(sectionData)
      ? JSON.parse(JSON.stringify(sectionData))
      : [];
  }

  if (
    sectionData &&
    typeof sectionData === "object"
  ) {
    return JSON.parse(JSON.stringify(sectionData));
  }

  return {};
};

// ========================================
// MAIN SECTION EDIT COMPONENT
// ========================================

const ContactusSectionEdit = ({
  isOpen,
  section,
  record,
  onClose,
  onSaved,
}) => {
  const dispatch = useDispatch();

  const {
    sectionEditLoading,
    sectionEditSuccess,
    sectionEditResponse,
    sectionEditError,
  } = useSelector((state) => state.contactus);

  const [formData, setFormData] = useState(null);

  const handledSuccess = useRef(false);

  const sectionName = section?.key;

  const fields = sectionFields[sectionName] || [];

  // ======================================
  // LOAD SELECTED SECTION
  // ======================================

  useEffect(() => {
    if (!isOpen || !sectionName || !record) {
      return;
    }

    handledSuccess.current = false;

    dispatch(contactusSectionEditReset());

    setFormData(
      createSectionForm(sectionName, record)
    );
  }, [
    isOpen,
    sectionName,
    record,
    dispatch,
  ]);

  // ======================================
  // SUCCESS MESSAGE
  // ======================================

  useEffect(() => {
    if (
      !isOpen ||
      !sectionEditSuccess ||
      handledSuccess.current
    ) {
      return;
    }

    handledSuccess.current = true;

    const message =
      sectionEditResponse?.message ??
      sectionEditResponse?.data?.message ??
      "Section updated successfully";

    window.alert(
      typeof message === "string"
        ? message
        : JSON.stringify(message)
    );

    // Runs after user clicks OK
    dispatch(contactusSectionEditReset());

    onSaved?.();
  }, [
    isOpen,
    sectionEditSuccess,
    sectionEditResponse,
    dispatch,
    onSaved,
  ]);

  // ======================================
  // UPDATE NORMAL FIELDS
  // ======================================

  const updateField = (key, value) => {
    setFormData((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // ======================================
  // UPDATE ARRAY FIELDS
  // ======================================

  const updateArrayItem = (
    index,
    key,
    value
  ) => {
    setFormData((previous) =>
      previous.map((item, itemIndex) => {
        if (index !== itemIndex) {
          return item;
        }

        if (key === null) {
          return value;
        }

        return {
          ...item,
          [key]: value,
        };
      })
    );
  };

  // ======================================
  // ADD ARRAY ITEM
  // ======================================

  const addArrayItem = () => {
    setFormData((previous) => [
      ...previous,

      sectionName === "social"
        ? {
            platform: "",
            url: "",
          }
        : "",
    ]);
  };

  // ======================================
  // REMOVE ARRAY ITEM
  // ======================================

  const removeArrayItem = (index) => {
    setFormData((previous) =>
      previous.filter(
        (_, itemIndex) => itemIndex !== index
      )
    );
  };

  // ======================================
  // SAVE SECTION PATCH
  // ======================================

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !sectionName ||
      formData === null ||
      sectionEditLoading
    ) {
      return;
    }

    let data = formData;

    if (sectionName === "social") {
      data = formData
        .filter(
          (item) =>
            item.platform?.trim() &&
            item.url?.trim()
        )
        .map((item) => ({
          ...item,
          platform: item.platform.trim(),
          url: item.url.trim(),
        }));
    }

    if (sectionName === "supportTopics") {
      data = formData
        .map((item) => item.trim())
        .filter(Boolean);
    }

    console.log(
      "PATCH sectionName:",
      sectionName
    );

    console.log(
      "PATCH section data:",
      data
    );

    dispatch(
      contactusSectionEditRequest({
        sectionName,
        data,
      })
    );
  };

  // ======================================
  // CLOSE MODAL
  // ======================================

  const handleClose = () => {
    if (sectionEditLoading) return;

    dispatch(contactusSectionEditReset());

    setFormData(null);

    onClose?.();
  };

  if (
    !isOpen ||
    !section ||
    !record ||
    formData === null
  ) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label={`Edit ${section.title}`}
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-xl"
      >

        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">

          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Edit {section.title}
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              Section: {sectionName}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={sectionEditLoading}
            aria-label="Close edit"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>

        </div>

        {/* FORM BODY */}

        <div className="space-y-4 overflow-y-auto px-5 py-5">

          {/* OBJECT FIELDS */}

          {fields.map((field) => (
            <label
              key={field.key}
              className={labelClass}
            >
              {field.label}

              {field.multiline ? (
                <textarea
                  rows={4}
                  value={
                    formData[field.key] ?? ""
                  }
                  onChange={(event) =>
                    updateField(
                      field.key,
                      event.target.value
                    )
                  }
                  className={`${inputClass} resize-none`}
                />
              ) : (
                <input
                  type={field.type || "text"}
                  value={
                    formData[field.key] ?? ""
                  }
                  onChange={(event) =>
                    updateField(
                      field.key,
                      event.target.value
                    )
                  }
                  className={inputClass}
                />
              )}
            </label>
          ))}

          {/* SOCIAL LINKS */}

          {sectionName === "social" &&
            formData.map((item, index) => (
              <div
                key={index}
                className="rounded-lg border border-gray-200 bg-gray-50 p-3"
              >

                <label className={labelClass}>
                  Platform

                  <input
                    type="text"
                    value={item.platform ?? ""}
                    onChange={(event) =>
                      updateArrayItem(
                        index,
                        "platform",
                        event.target.value
                      )
                    }
                    className={inputClass}
                  />
                </label>

                <label className={`${labelClass} mt-3`}>
                  URL

                  <input
                    type="url"
                    value={item.url ?? ""}
                    onChange={(event) =>
                      updateArrayItem(
                        index,
                        "url",
                        event.target.value
                      )
                    }
                    className={inputClass}
                  />
                </label>

                <button
                  type="button"
                  onClick={() =>
                    removeArrayItem(index)
                  }
                  className="mt-3 flex items-center gap-1 text-xs font-medium text-red-500 hover:text-red-600"
                >
                  <Trash2 size={14} />
                  Remove Link
                </button>

              </div>
            ))}

          {/* SUPPORT TOPICS */}

          {sectionName === "supportTopics" &&
            formData.map((topic, index) => (
              <div
                key={index}
                className="flex items-center gap-2"
              >

                <input
                  type="text"
                  value={topic}
                  onChange={(event) =>
                    updateArrayItem(
                      index,
                      null,
                      event.target.value
                    )
                  }
                  className={`${inputClass} mt-0 flex-1`}
                />

                <button
                  type="button"
                  onClick={() =>
                    removeArrayItem(index)
                  }
                  aria-label="Remove topic"
                  className="rounded-lg bg-red-50 p-2 text-red-500 hover:bg-red-100"
                >
                  <Trash2 size={16} />
                </button>

              </div>
            ))}

          {/* ADD ARRAY ITEM */}

          {["social", "supportTopics"].includes(
            sectionName
          ) && (
            <button
              type="button"
              onClick={addArrayItem}
              className="flex items-center gap-2 rounded-lg border border-dashed border-indigo-300 px-3 py-2 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
            >
              <Plus size={15} />
              Add Item
            </button>
          )}

          {/* BACKEND ERROR */}

          {sectionEditError && (
            <p
              role="alert"
              className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600"
            >
              {sectionEditError}
            </p>
          )}

        </div>

        {/* FOOTER */}

        <div className="flex justify-end gap-3 border-t border-gray-100 px-5 py-4">

          <button
            type="button"
            onClick={handleClose}
            disabled={sectionEditLoading}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={sectionEditLoading}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Save size={16} />

            {sectionEditLoading
              ? "Saving..."
              : "Save Changes"}
          </button>

        </div>

      </form>
    </div>
  );
};

export default ContactusSectionEdit;
