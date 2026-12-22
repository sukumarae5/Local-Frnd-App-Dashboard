
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useDispatch, useSelector } from "react-redux";

import {
  CirclePlus,
  SquarePen,
  X,
  Send,
  FilePenLine,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

import DataTable from "../../components/table/DataTable";
import RequestModelbox from "./RequestModelbox";
import ContactusAddfrom from "./ContactusAddfrom";
import ContactusEdit from "./ContactusEdit";
import ContactusSectionCards from "./ContactusSectionCards";

import {
  contactusFetchRequest,
  contactusStatusRequest,
  contactusStatusReset,
  contactusPublishRequest,
  contactusPublishReset,
} from "../../Features/Contactus/ContactusAction";

// ========================================
// EXISTING TABS
// ========================================

const tabs = [
  { key: "general", label: "General Info" },
  { key: "offices", label: "Offices" },
  { key: "form", label: "Form Settings" },
  { key: "requests", label: "Requests" },
  { key: "analytics", label: "Analytics" },
];

// ========================================
// FORMAT BACKEND RECORD
// ========================================

const formatContactusRecord = (item, index) => {
  const backendId = item.id ?? item._id ?? null;

  return {
    ...item,

    id: String(
      backendId ??
        `${item.language || "en"}-${
          item.slug || "contact-us"
        }-${index}`
    ),

    backendId,
  };
};

// ========================================
// STATUS BADGE
// ========================================

const StatusBadge = ({ status }) => {
  const normalizedStatus = String(
    status || ""
  ).toLowerCase();

  const statusStyles = {
    draft: "bg-amber-50 text-amber-700",
    published: "bg-emerald-50 text-emerald-700",
    archived: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${
        statusStyles[normalizedStatus] ||
        "bg-gray-100 text-gray-600"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
};

// ========================================
// DRAFT / PUBLISH MODAL
// ========================================

const ContactusPublishingModal = ({
  record,
  actionType,
  onClose,
  onCompleted,
}) => {
  const dispatch = useDispatch();

  const {
    statusLoading,
    statusSuccess,
    statusResponse,
    statusError,

    publishLoading,
    publishSuccess,
    publishResponse,
    publishError,
  } = useSelector((state) => state.contactus);

  const [changeNote, setChangeNote] = useState(
    "Publishing contact us"
  );

  const handledSuccess = useRef(false);

  const isOpen = Boolean(record && actionType);

  const isDraftAction = actionType === "draft";

  const isLoading = isDraftAction
    ? statusLoading
    : publishLoading;

  const isSuccess = isDraftAction
    ? statusSuccess
    : publishSuccess;

  const backendResponse = isDraftAction
    ? statusResponse
    : publishResponse;

  const backendError = isDraftAction
    ? statusError
    : publishError;

  const language = record?.language || "en";

  // ======================================
  // RESET ACTION STATE WHEN MODAL OPENS
  // ======================================

  useEffect(() => {
    if (!isOpen) return;

    handledSuccess.current = false;

    setChangeNote("Publishing contact us");

    if (actionType === "draft") {
      dispatch(contactusStatusReset());
    } else if (actionType === "publish") {
      dispatch(contactusPublishReset());
    }
  }, [
    isOpen,
    actionType,
    record?.id,
    dispatch,
  ]);

  // ======================================
  // SUCCESS RESPONSE FROM REDUX
  // ======================================

  useEffect(() => {
    if (
      !isOpen ||
      !isSuccess ||
      handledSuccess.current
    ) {
      return;
    }

    handledSuccess.current = true;

    const message =
      backendResponse?.message ??
      backendResponse?.data?.message ??
      (isDraftAction
        ? "Contact Us saved as draft successfully"
        : "Contact Us published successfully");

    window.alert(
      typeof message === "string"
        ? message
        : JSON.stringify(message)
    );

    // Executes after the user clicks OK.

    if (isDraftAction) {
      dispatch(contactusStatusReset());
    } else {
      dispatch(contactusPublishReset());
    }

    onCompleted?.();
  }, [
    isOpen,
    isSuccess,
    backendResponse,
    isDraftAction,
    dispatch,
    onCompleted,
  ]);

  // ======================================
  // CLOSE MODAL
  // ======================================

  const handleClose = () => {
    if (isLoading) return;

    if (isDraftAction) {
      dispatch(contactusStatusReset());
    } else {
      dispatch(contactusPublishReset());
    }

    onClose?.();
  };

  // ======================================
  // SEND SELECTED ROW TO REDUX SAGA
  // ======================================

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!record || isLoading) return;

    if (!record.language) {
      window.alert(
        "Language is missing in the selected backend record."
      );
      return;
    }

    handledSuccess.current = false;

    if (isDraftAction) {
      // PATCH /contact_us/status

      const payload = {
        language: record.language,
        status: "draft",
      };

      console.log(
        "Selected Draft Table Row:",
        record
      );

      console.log(
        "Draft PATCH Payload:",
        payload
      );

      dispatch(
        contactusStatusRequest(payload)
      );

      return;
    }

    // POST /contact_us/publish

    const trimmedNote = changeNote.trim();

    if (!trimmedNote) {
      window.alert("Change note is required.");
      return;
    }

    const payload = {
      language: record.language,
      changeNote: trimmedNote,
    };

    console.log(
      "Selected Publish Table Row:",
      record
    );

    console.log(
      "Publish POST Payload:",
      payload
    );

    dispatch(
      contactusPublishRequest(payload)
    );
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[180] flex items-center justify-center bg-black/40 p-4"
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
        aria-label={
          isDraftAction
            ? "Save as Draft"
            : "Publish Contact Us"
        }
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >

        {/* MODAL HEADER */}

        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">

          <div className="flex items-center gap-3">

            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                isDraftAction
                  ? "bg-amber-50 text-amber-600"
                  : "bg-emerald-50 text-emerald-600"
              }`}
            >
              {isDraftAction ? (
                <FilePenLine size={21} />
              ) : (
                <Send size={21} />
              )}
            </div>

            <div>
              <h3 className="text-base font-semibold text-gray-900">
                {isDraftAction
                  ? "Save as Draft"
                  : "Publish Contact Us"}
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                Manage selected table record
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>

        </div>

        {/* MODAL CONTENT */}

        <div className="space-y-4 overflow-y-auto p-5">

          {/* SELECTED RECORD DETAILS */}

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">

            <div className="flex items-start justify-between gap-3">

              <div className="min-w-0">
                <p className="text-xs text-gray-400">
                  Page Title
                </p>

                <h4 className="mt-1 truncate text-sm font-semibold text-gray-900">
                  {record.title || "Contact Us"}
                </h4>
              </div>

              <StatusBadge status={record.status} />

            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">

              <div>
                <p className="text-xs text-gray-400">
                  Language
                </p>

                <p className="mt-1 text-sm font-semibold text-indigo-600">
                  {language}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  Record ID
                </p>

                <p className="mt-1 text-sm font-semibold text-gray-700">
                  {record.backendId ?? record.id}
                </p>
              </div>

            </div>

            <div className="mt-3">

              <p className="text-xs text-gray-400">
                Page Key
              </p>

              <p className="mt-1 text-sm font-medium text-gray-700">
                {record.pageKey || "contact_us"}
              </p>

            </div>
          </div>

          {/* DRAFT CONFIRMATION */}

          {isDraftAction && (
            <div className="rounded-lg border border-amber-100 bg-amber-50 p-3">

              <div className="flex items-start gap-2">

                <AlertTriangle
                  size={18}
                  className="mt-0.5 shrink-0 text-amber-600"
                />

                <div>
                  <p className="text-sm font-semibold text-amber-800">
                    Change status to Draft?
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-amber-700">
                    You are changing the selected
                    Contact Us language page to draft.
                    This action will update its
                    backend publishing status.
                  </p>
                </div>

              </div>

            </div>
          )}

          {/* PUBLISH CHANGE NOTE */}

          {!isDraftAction && (
            <div>

              <label
                htmlFor="contactus-publish-note"
                className="block text-xs font-semibold text-gray-600"
              >
                Change Note
              </label>

              <textarea
                id="contactus-publish-note"
                rows={3}
                required
                value={changeNote}
                onChange={(event) =>
                  setChangeNote(event.target.value)
                }
                placeholder="Publishing contact us"
                className="mt-2 w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-indigo-500"
              />

              <p className="mt-1.5 text-xs text-gray-400">
                This note will be sent with your
                publish request.
              </p>

            </div>
          )}

          {/* REQUEST PREVIEW */}

          <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">

            <div className="flex items-center justify-between">

              <p className="text-xs font-semibold text-gray-600">
                API Request
              </p>

              <span
                className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                  isDraftAction
                    ? "bg-amber-100 text-amber-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {isDraftAction ? "PATCH" : "POST"}
              </span>

            </div>

            <p className="mt-2 break-all font-mono text-xs text-indigo-600">
              {isDraftAction
                ? "/contact_us/status"
                : "/contact_us/publish"}
            </p>

            <pre className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-white p-3 text-xs leading-relaxed text-gray-600">
              {JSON.stringify(
                isDraftAction
                  ? {
                      language: record.language,
                      status: "draft",
                    }
                  : {
                      language: record.language,
                      changeNote: changeNote.trim(),
                    },
                null,
                2
              )}
            </pre>

          </div>

          {/* BACKEND ERROR */}

          {backendError && (
            <div
              role="alert"
              className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600"
            >
              {backendError}
            </div>
          )}

        </div>

        {/* MODAL FOOTER */}

        <div className="flex justify-end gap-3 border-t border-gray-100 bg-white px-5 py-4">

          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              isLoading ||
              !record.language ||
              (!isDraftAction && !changeNote.trim())
            }
            className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
              isDraftAction
                ? "bg-amber-500 hover:bg-amber-600"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >

            {isDraftAction ? (
              <FilePenLine size={16} />
            ) : (
              <CheckCircle2 size={16} />
            )}

            {isLoading
              ? "Processing..."
              : isDraftAction
              ? "Confirm Draft"
              : "Confirm Publish"}

          </button>

        </div>

      </form>
    </div>
  );
};

// ========================================
// MAIN CONTACT US DASHBOARD
// ========================================

const ContactUs = () => {
  const dispatch = useDispatch();

  // ======================================
  // EXISTING STATE
  // ======================================

  const [activeTab, setActiveTab] =
    useState("general");

  const [selectedRequest, setSelectedRequest] =
    useState(null);

  const [isAddOpen, setIsAddOpen] =
    useState(false);

  const [selectedCmsPage, setSelectedCmsPage] =
    useState(null);

  const [editingRow, setEditingRow] =
    useState(null);

  const [editedRecords, setEditedRecords] =
    useState({});

  // ======================================
  // NEW SELECTED ROW STATE
  // ======================================

  const [publishingRow, setPublishingRow] =
    useState(null);

  const [publishingAction, setPublishingAction] =
    useState(null);

  // ======================================
  // REDUX GET STATE
  // ======================================

  const {
    contactusData = [],
    fetchLoading,
    fetchError,
  } = useSelector((state) => state.contactus);

  // ======================================
  // INITIAL GET API
  // ======================================

  useEffect(() => {
    dispatch(contactusFetchRequest());
  }, [dispatch]);

  // ======================================
  // TABLE BACKEND RECORDS
  // ======================================

  const requestData = useMemo(() => {
    const records = Array.isArray(contactusData)
      ? contactusData
      : [];

    return records
      .filter(
        (item) =>
          item &&
          typeof item === "object" &&
          !Array.isArray(item)
      )
      .map(formatContactusRecord)
      .map(
        (row) => editedRecords[row.id] || row
      );

  }, [contactusData, editedRecords]);

  // ======================================
  // SELECT CONTACT PAGE
  // EXISTING SECTION CARDS FUNCTIONALITY
  // ======================================

  const selectedContactPage = useMemo(
    () =>
      requestData.find(
        (row) => row.pageKey === "contact_us"
      ) ??
      requestData[0] ??
      null,
    [requestData]
  );

  // ======================================
  // EXISTING ADD SUCCESS
  // ======================================

  const handleSavedContact = useCallback(() => {
    setIsAddOpen(false);

    dispatch(contactusFetchRequest());
  }, [dispatch]);

  // ======================================
  // EXISTING TABLE EDIT SUCCESS
  // ======================================

  const handleEdited = useCallback(() => {
    setEditingRow(null);
    setSelectedCmsPage(null);
    setEditedRecords({});

    dispatch(contactusFetchRequest());
  }, [dispatch]);

  // ======================================
  // EXISTING TABLE ROW CLICK
  // ======================================

  const handleTableRowClick = (row) => {
    if (row?.content) {
      setSelectedCmsPage(row);
    } else {
      setSelectedRequest(row);
    }
  };

  // ======================================
  // EXISTING REQUEST STATUS HANDLER
  // ======================================

  const updateRequestStatus = (
    request,
    status
  ) => {
    if (!request) return;

    setEditedRecords((previous) => ({
      ...previous,

      [request.id]: {
        ...request,
        status,
      },
    }));

    setSelectedRequest(null);
  };

  // ======================================
  // OPEN PARTICULAR ROW DRAFT / PUBLISH
  // ======================================

  const handleOpenPublishing = (
    row,
    actionType
  ) => {
    if (!row) return;

    console.log(
      "Selected Contact Us Row:",
      row
    );

    console.log(
      "Selected Action:",
      actionType
    );

    setPublishingRow(row);
    setPublishingAction(actionType);
  };

  // ======================================
  // CLOSE DRAFT / PUBLISH MODAL
  // ======================================

  const handleClosePublishing = useCallback(() => {
    setPublishingRow(null);
    setPublishingAction(null);
  }, []);

  // ======================================
  // DRAFT / PUBLISH SUCCESS
  // REFRESH GET AFTER ALERT OK
  // ======================================

  const handlePublishingCompleted = useCallback(() => {
    setPublishingRow(null);
    setPublishingAction(null);

    setEditedRecords({});

    dispatch(contactusFetchRequest());
  }, [dispatch]);

  // ======================================
  // TABLE COLUMNS
  // ORIGINAL + STATUS + DRAFT/PUBLISH
  // ======================================

  const requestColumns = [
    {
      key: "title",
      label: "Title",
      width: "1.2fr",

      render: (row) => (
        <span className="font-medium text-gray-700">
          {row.title || "—"}
        </span>
      ),
    },

    {
      key: "slug",
      label: "Slug",
      width: "1fr",

      render: (row) => (
        <span className="text-gray-600">
          {row.slug || "—"}
        </span>
      ),
    },

    {
      key: "language",
      label: "Language",
      width: "90px",

      render: (row) => (
        <span className="text-gray-600">
          {row.language || "—"}
        </span>
      ),
    },

    {
      key: "heading",
      label: "Heading",
      width: "1fr",

      render: (row) => (
        <span className="text-gray-600">
          {row.content?.heading || "—"}
        </span>
      ),
    },

    {
      key: "support",
      label: "Support Email",
      width: "1.4fr",

      render: (row) => (
        <span className="text-gray-600">
          {row.content?.email?.support || "—"}
        </span>
      ),
    },

    // ==================================
    // NEW STATUS COLUMN
    // ==================================

    {
      key: "status",
      label: "Status",
      width: "110px",

      render: (row) => (
        <StatusBadge status={row.status} />
      ),
    },

    // ==================================
    // ACTION BUTTONS
    // ==================================

    {
      key: "action",
      label: "Action",
      width: "330px",
      align: "right",

      render: (row) => (
        <div
          className="flex items-center justify-end gap-1.5"
          onClick={(event) =>
            event.stopPropagation()
          }
        >

          {/* ORIGINAL VIEW */}

          <button
            type="button"
            onClick={() =>
              setSelectedCmsPage(row)
            }
            className="rounded-md px-2 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
          >
            View
          </button>

          {/* ORIGINAL EDIT */}

          <button
            type="button"
            onClick={() =>
              setEditingRow(row)
            }
            title="Edit"
            aria-label={`Edit ${row.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100"
          >
            <SquarePen size={15} />
          </button>

          {/* NEW DRAFT BUTTON */}

          <button
            type="button"
            onClick={() =>
              handleOpenPublishing(
                row,
                "draft"
              )
            }
            disabled={
              String(
                row.status || ""
              ).toLowerCase() === "draft"
            }
            title="Save as Draft"
            className="flex items-center justify-center gap-1 rounded-md bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FilePenLine size={14} />
            Draft
          </button>

          {/* NEW PUBLISH BUTTON */}

          <button
            type="button"
            onClick={() =>
              handleOpenPublishing(
                row,
                "publish"
              )
            }
            title="Publish Contact Us"
            className="flex items-center justify-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
          >
            <Send size={14} />
            Publish
          </button>

        </div>
      ),
    },
  ];

  const details = selectedCmsPage?.content;

  // ========================================
  // MAIN PAGE DESIGN
  // ========================================

  return (
    <div className="min-h-screen bg-[#F7F7FB] px-6 py-5 font-sans text-gray-900">

      {/* ==================================
          EXISTING TABS
      ================================== */}

      <div className="mb-5 flex items-center gap-6 border-b border-gray-200">

        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() =>
              setActiveTab(tab.key)
            }
            className={`flex items-center gap-2 border-b-2 pb-3 text-sm font-medium ${
              activeTab === tab.key
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}

      </div>

      {/* ==================================
          EXISTING TABLE
      ================================== */}

      <section className="w-full rounded-xl border border-gray-200 bg-white px-5 py-4">

        <div className="flex items-center justify-between">

          <h3 className="text-sm font-semibold text-gray-800">
            Recent Requests
          </h3>

          {/* EXISTING ADD BUTTON */}

          <button
            type="button"
            onClick={() =>
              setIsAddOpen(true)
            }
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <CirclePlus className="h-4 w-4" />
            Add
          </button>

        </div>

        {/* GET LOADING */}

        {fetchLoading && (
          <p className="mt-2 text-xs text-gray-500">
            Loading Contact Us data...
          </p>
        )}

        {/* GET ERROR */}

        {fetchError && (
          <p
            role="alert"
            className="mt-2 text-xs text-red-500"
          >
            {fetchError}
          </p>
        )}

        {/* ORIGINAL DATATABLE */}

        <DataTable
          columns={requestColumns}
          data={requestData}
          rowKey="id"
          onRowClick={handleTableRowClick}
          bordered={false}
          stickyHeader={false}
          className="mt-2"
        />

      </section>

      {/* ==================================
          EXISTING SECTION CARDS
          NO DESIGN CHANGES
      ================================== */}

      <ContactusSectionCards
        record={selectedContactPage}
      />

      {/* ==================================
          NEW ROW-WISE DRAFT/PUBLISH MODAL
      ================================== */}

      <ContactusPublishingModal
        record={publishingRow}
        actionType={publishingAction}
        onClose={handleClosePublishing}
        onCompleted={handlePublishingCompleted}
      />

      {/* ==================================
          EXISTING TABLE EDIT MODAL
      ================================== */}

      <ContactusEdit
        isOpen={Boolean(editingRow)}
        record={editingRow}
        onClose={() =>
          setEditingRow(null)
        }
        onSaved={handleEdited}
      />

      {/* ==================================
          EXISTING ADD FORM
      ================================== */}

      <ContactusAddfrom
        isOpen={isAddOpen}
        onClose={() =>
          setIsAddOpen(false)
        }
        onSaved={handleSavedContact}
      />

      {/* ==================================
          EXISTING VIEW DETAILS MODAL
      ================================== */}

      {selectedCmsPage && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setSelectedCmsPage(null);
            }
          }}
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Contact Us Details"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
          >

            {/* VIEW HEADER */}

            <div className="mb-5 flex items-center justify-between">

              <h3 className="text-lg font-semibold text-gray-900">
                Contact Us Details
              </h3>

              <button
                type="button"
                onClick={() =>
                  setSelectedCmsPage(null)
                }
                aria-label="Close details"
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>

            </div>

            {/* VIEW DATA */}

            <div className="space-y-3 text-sm text-gray-700">

              <p>
                <strong>Title: </strong>
                {selectedCmsPage.title}
              </p>

              <p>
                <strong>Language: </strong>
                {selectedCmsPage.language}
              </p>

              <p>
                <strong>Slug: </strong>
                {selectedCmsPage.slug}
              </p>

              <div className="flex items-center gap-2">
                <strong>Status: </strong>

                <StatusBadge
                  status={selectedCmsPage.status}
                />
              </div>

              <p>
                <strong>Heading: </strong>
                {details?.heading}
              </p>

              <p>
                <strong>Description: </strong>
                {details?.description}
              </p>

              <p>
                <strong>Support Email: </strong>
                {details?.email?.support}
              </p>

              <p>
                <strong>Business Email: </strong>
                {details?.email?.business}
              </p>

              <p>
                <strong>Phone Number: </strong>
                {details?.phone?.number}
              </p>

              <p>
                <strong>Working Hours: </strong>
                {details?.phone?.hours}
              </p>

              {/* ADDRESS */}

              <div>
                <strong>Address: </strong>

                <p className="mt-1 text-gray-600">
                  {Object.values(
                    details?.address || {}
                  ).join(", ")}
                </p>
              </div>

              {/* SOCIAL */}

              <div>
                <strong>Social Links:</strong>

                <div className="mt-2 space-y-2">

                  {(Array.isArray(details?.social)
                    ? details.social
                    : []
                  ).map((social, index) => (
                    <div key={index}>

                      <span className="font-medium capitalize">
                        {social.platform}:{" "}
                      </span>

                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all text-indigo-600 hover:underline"
                      >
                        {social.url}
                      </a>

                    </div>
                  ))}

                </div>
              </div>

              {/* SUPPORT TOPICS */}

              <div>
                <strong>Support Topics:</strong>

                <div className="mt-2 flex flex-wrap gap-2">

                  {(Array.isArray(details?.supportTopics)
                    ? details.supportTopics
                    : []
                  ).map((topic, index) => (
                    <span
                      key={index}
                      className="rounded-md bg-indigo-50 px-2 py-1 text-xs text-indigo-600"
                    >
                      {topic}
                    </span>
                  ))}

                </div>
              </div>

              <p>
                <strong>Change Note: </strong>
                {selectedCmsPage.changeNote || "—"}
              </p>

            </div>

            {/* VIEW FOOTER */}

            <div className="mt-6 flex justify-end">

              <button
                type="button"
                onClick={() =>
                  setSelectedCmsPage(null)
                }
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Close
              </button>

            </div>

          </div>
        </div>
      )}

      {/* ==================================
          EXISTING REQUEST MODAL
      ================================== */}

      <RequestModelbox
        isOpen={Boolean(selectedRequest)}
        request={selectedRequest}
        onClose={() =>
          setSelectedRequest(null)
        }
        onReply={(request) =>
          console.log(
            "Reply to customer:",
            request
          )
        }
        onEscalate={(request) =>
          updateRequestStatus(
            request,
            "In Progress"
          )
        }
        onResolve={(request) =>
          updateRequestStatus(
            request,
            "Resolved"
          )
        }
      />

    </div>
  );
};
export default ContactUs;

