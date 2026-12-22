
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { useDispatch, useSelector } from "react-redux";

import {
  AlignLeft,
  FileText,
  Phone,
  MapPin,
  Share2,
  ListChecks,
  SquarePen,
  Trash2,
  X,
  AlertTriangle,
} from "lucide-react";

import {
  contactusFetchRequest,
  contactusSectionDeleteRequest,
  contactusSectionDeleteReset,
} from "../../Features/Contactus/ContactusAction";

import ContactusSectionEdit from "./ContactusSectionEdit";

// ========================================
// SECTION CONFIGURATION
// EXACT BACKEND SECTION NAMES
// ========================================

const sections = [
  {
    key: "phone",
    title: "Phone Information",
    description: "Contact number and working hours",
    icon: Phone,
  },
  {
    key: "social",
    title: "Social Media",
    description: "Social media links",
    icon: Share2,
  },
  {
    key: "address",
    title: "Office Address",
    description: "Business address details",
    icon: MapPin,
  },
  {
    key: "heading",
    title: "Page Heading",
    description: "Contact page main heading",
    icon: AlignLeft,
  },
  {
    key: "description",
    title: "Page Description",
    description: "Contact page description",
    icon: FileText,
  },
  {
    key: "supportTopics",
    title: "Support Topics",
    description: "Customer support categories",
    icon: ListChecks,
  },
];

// ========================================
// DISPLAY BACKEND SECTION PREVIEW
// ========================================

const getSectionPreview = (section, content) => {
  const data = content?.[section.key];

  switch (section.key) {
    case "heading":
    case "description":
      return data || "Not configured";

    case "phone":
      return data?.number || "Not configured";

    case "address":
      return [
        data?.city,
        data?.state,
      ]
        .filter(Boolean)
        .join(", ") || "Not configured";

    case "social":
      return Array.isArray(data)
        ? `${data.length} social links`
        : "Not configured";

    case "supportTopics":
      return Array.isArray(data)
        ? `${data.length} support topics`
        : "Not configured";

    default:
      return "Not configured";
  }
};

// ========================================
// MAIN COMPONENT
// ========================================

const ContactusSectionCards = ({ record }) => {
  const dispatch = useDispatch();

  const {
    sectionDeleteLoading,
    sectionDeleteSuccess,
    sectionDeleteResponse,
    sectionDeleteError,
  } = useSelector((state) => state.contactus);

  const [editingSection, setEditingSection] =
    useState(null);

  const [deletingSection, setDeletingSection] =
    useState(null);

  const handledDelete = useRef(false);

  // ======================================
  // OPEN EDIT MODAL
  // ========================================

  const handleOpenEdit = (section) => {
    if (!record || !section?.key) {
      return;
    }

    // Exact backend casing.
    const sectionName = section.key;

    console.log(
      "EDIT selected sectionName:",
      sectionName
    );

    setEditingSection(section);
  };

  // ======================================
  // CLOSE EDIT MODAL
  // ========================================

  const handleCloseEdit = () => {
    setEditingSection(null);
  };

  // ======================================
  // EDIT SUCCESS CALLBACK
  // ========================================

  const handleSectionSaved = useCallback(() => {
    setEditingSection(null);

    // Refresh GET after success alert OK.
    dispatch(contactusFetchRequest());
  }, [dispatch]);

  // ======================================
  // OPEN DELETE CONFIRMATION
  // ========================================

  const handleOpenDelete = (section) => {
    if (!record || !section?.key) {
      return;
    }

    handledDelete.current = false;

    dispatch(contactusSectionDeleteReset());

    console.log(
      "DELETE selected sectionName:",
      section.key
    );

    setDeletingSection(section);
  };

  // ======================================
  // CLOSE DELETE CONFIRMATION
  // ========================================

  const handleCloseDelete = () => {
    if (sectionDeleteLoading) {
      return;
    }

    dispatch(contactusSectionDeleteReset());

    setDeletingSection(null);
  };

  // ======================================
  // SEND DELETE REQUEST
  // ========================================

  const handleConfirmDelete = () => {
    if (
      !record ||
      !deletingSection?.key ||
      sectionDeleteLoading
    ) {
      return;
    }

    const sectionName = deletingSection.key;

    // Verify selected section exists
    // in the latest GET API record.
    if (
      !Object.prototype.hasOwnProperty.call(
        record.content || {},
        sectionName
      )
    ) {
      window.alert(
        `Section "${sectionName}" is not present in the current GET response.`
      );
      return;
    }

    console.log("========== DELETE CARD ==========");
    console.log("Clicked card:", deletingSection.title);
    console.log("Exact sectionName:", sectionName);
    console.log(
      "Backend content keys:",
      Object.keys(record.content || {})
    );

    handledDelete.current = false;

    // Send exact backend section name.
    // Example: supportTopics (capital T).
    dispatch(
      contactusSectionDeleteRequest(sectionName)
    );
  };

  // ======================================
  // DELETE SUCCESS RESPONSE
  // ========================================

  useEffect(() => {
    if (
      !deletingSection ||
      !sectionDeleteSuccess ||
      handledDelete.current
    ) {
      return;
    }

    handledDelete.current = true;

    const message =
      sectionDeleteResponse?.message ??
      sectionDeleteResponse?.data?.message ??
      "Section deleted successfully";

    window.alert(
      typeof message === "string"
        ? message
        : JSON.stringify(message)
    );

    dispatch(contactusSectionDeleteReset());

    setDeletingSection(null);

    // Refresh GET after alert OK.
    dispatch(contactusFetchRequest());

  }, [
    deletingSection,
    sectionDeleteSuccess,
    sectionDeleteResponse,
    dispatch,
  ]);

  // ======================================
  // FILTER SECTIONS FROM GET RESPONSE
  // ========================================

  const content = record?.content || {};

  const availableSections = record
    ? sections.filter(
        (section) =>
          Object.prototype.hasOwnProperty.call(
            content,
            section.key
          ) &&
          content[section.key] !== null &&
          content[section.key] !== undefined
      )
    : [];

  // ======================================
  // RENDER
  // ========================================

  return (
    <>
      {/* ==================================
          MANAGE CONTACT SECTIONS
      ================================== */}

      <div className="mt-5 rounded-xl border border-gray-200 bg-white p-5">

        {/* SECTION HEADER */}

        <div className="mb-5 flex items-center justify-between gap-3">

          <div>
            <h3 className="text-sm font-semibold text-gray-800">
              Manage Contact Sections
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              Edit or delete each section separately
            </p>
          </div>

          <span className="shrink-0 rounded-lg bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
            {availableSections.length} Sections
          </span>

        </div>

        {/* SECTION CARDS GRID */}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

          {availableSections.map((section) => {
            const Icon = section.icon;

            return (
              <div
                key={section.key}
                className="rounded-xl border border-gray-200 bg-white p-4 transition-shadow hover:shadow-sm"
              >

                {/* CARD ICON AND TITLE */}

                <div className="flex items-start gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0 flex-1">

                    <h4 className="text-sm font-semibold text-gray-800">
                      {section.title}
                    </h4>

                    <p className="mt-1 text-xs text-gray-400">
                      {section.description}
                    </p>

                  </div>
                </div>

                {/* LIVE BACKEND VALUE */}

                <div className="mt-4 min-h-[34px]">
                  <p className="line-clamp-2 break-words text-xs leading-relaxed text-gray-600">
                    {getSectionPreview(
                      section,
                      content
                    )}
                  </p>
                </div>

                {/* EDIT AND DELETE BUTTONS */}

                <div className="mt-4 flex gap-2 border-t border-gray-100 pt-3">

                  <button
                    type="button"
                    onClick={() =>
                      handleOpenEdit(section)
                    }
                    aria-label={`Edit ${section.title}`}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-100"
                  >
                    <SquarePen size={14} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleOpenDelete(section)
                    }
                    aria-label={`Delete ${section.title}`}
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-100"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>

                </div>
              </div>
            );
          })}

        </div>

        {/* EMPTY STATE */}

        {availableSections.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-400">
            No Contact Us sections available.
          </p>
        )}
      </div>

      {/* ==================================
          SEPARATE SECTION EDIT MODAL
      ================================== */}

      <ContactusSectionEdit
        isOpen={Boolean(editingSection)}
        section={editingSection}
        record={record}
        onClose={handleCloseEdit}
        onSaved={handleSectionSaved}
      />

      {/* ==================================
          DELETE CONFIRMATION MODAL
      ================================== */}

      {deletingSection && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center bg-black/40 p-4">

          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-section-title"
            className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl"
          >

            {/* CLOSE */}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCloseDelete}
                disabled={sectionDeleteLoading}
                aria-label="Close delete dialog"
                className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            {/* WARNING ICON */}

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertTriangle size={24} />
            </div>

            {/* TITLE */}

            <h3
              id="delete-section-title"
              className="text-lg font-semibold text-gray-900"
            >
              Delete Section?
            </h3>

            {/* SELECTED SECTION NAME */}

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Are you sure you want to delete the{" "}
              <strong className="text-gray-800">
                {deletingSection.title}
              </strong>{" "}
              section from Contact Us?
            </p>

            <div className="mt-3 rounded-lg bg-gray-50 px-3 py-2">
              <p className="text-xs text-gray-500">
                Backend section name
              </p>

              <p className="mt-1 font-mono text-sm font-semibold text-indigo-600">
                {deletingSection.key}
              </p>
            </div>

            {/* BACKEND DELETE ERROR */}

            {sectionDeleteError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600"
              >
                {sectionDeleteError}
              </div>
            )}

            {/* BUTTONS */}

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={handleCloseDelete}
                disabled={sectionDeleteLoading}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={sectionDeleteLoading}
                className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                <Trash2 size={15} />

                {sectionDeleteLoading
                  ? "Deleting..."
                  : "Delete Section"}
              </button>

            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ContactusSectionCards;
