
import React, {
  useEffect,
  useRef,
  useState,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Star } from "lucide-react";

import {
  feedbackStatusRequest,
  feedbackAssignRequest,
  feedbackPriorityRequest,
  feedbackFetchRequest,
  feedbackClearError,
  feedbackClearSuccess,
} from "../../Features/Feedback/FeedbackAction";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500";

const feedbackIdOf = (item) =>
  item?.feedbackId ?? item?.feedback_id ?? item?.id;

const FeedbackEditfrom = ({ feedback, onClose }) => {
  const dispatch = useDispatch();

  const {
    actionLoading = false,
    error = null,
    success = null,
    statusResponseMessage = null,
  } = useSelector((state) => state.feedback ?? {});

  const feedbackId = feedbackIdOf(feedback);

  const [status, setStatus] = useState(
    feedback?.status || "open"
  );

  const [resolutionNote, setResolutionNote] = useState(
    feedback?.resolutionNote || ""
  );

  const [assignedToId, setAssignedToId] = useState(
    feedback?.assignedToId ?? ""
  );

  const [priority, setPriority] = useState(
    feedback?.priority || "medium"
  );

  const [submittedAction, setSubmittedAction] = useState(null);

  const alertShownRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Update form only when a different feedback is selected.
  useEffect(() => {
    setStatus(feedback?.status || "open");
    setResolutionNote(feedback?.resolutionNote || "");
    setAssignedToId(feedback?.assignedToId ?? "");
    setPriority(feedback?.priority || "medium");
  }, [feedbackId]);

  // Handle successful backend update.
  useEffect(() => {
    if (!submittedAction || success !== submittedAction) {
      return;
    }

    if (alertShownRef.current) return;

    alertShownRef.current = true;

    const message =
      submittedAction === "status"
        ? statusResponseMessage ||
          "Feedback status updated successfully"
        : submittedAction === "assigned"
        ? "Feedback assigned successfully"
        : "Feedback priority updated successfully";

    // Wait until the user clicks OK.
    window.alert(message);

    // Close modal and refresh the table.
    onCloseRef.current?.();

    dispatch(feedbackClearSuccess());
    dispatch(feedbackFetchRequest());
  }, [
    submittedAction,
    success,
    statusResponseMessage,
    dispatch,
  ]);

  const clearPreviousResult = () => {
    alertShownRef.current = false;
    dispatch(feedbackClearError());
    dispatch(feedbackClearSuccess());
  };

  const handleStatusUpdate = (event) => {
    event.preventDefault();

    if (feedbackId == null || actionLoading) return;

    clearPreviousResult();
    setSubmittedAction("status");

    dispatch(
      feedbackStatusRequest(feedbackId, {
        status,
        resolutionNote: resolutionNote.trim(),
      })
    );
  };

  const handleAssignAdmin = (event) => {
    event.preventDefault();

    if (
      feedbackId == null ||
      !assignedToId ||
      actionLoading
    ) {
      return;
    }

    clearPreviousResult();
    setSubmittedAction("assigned");

    dispatch(
      feedbackAssignRequest(feedbackId, {
        assignedToId: Number(assignedToId),
      })
    );
  };

  const handlePriorityUpdate = (event) => {
    event.preventDefault();

    if (feedbackId == null || actionLoading) return;

    clearPreviousResult();
    setSubmittedAction("priority");

    dispatch(
      feedbackPriorityRequest(feedbackId, {
        priority,
      })
    );
  };

  const closeModal = () => {
    if (actionLoading) return;

    dispatch(feedbackClearError());
    dispatch(feedbackClearSuccess());
    onCloseRef.current?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Feedback ${feedbackId}`}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Feedback Details
            </h2>

            <p className="mt-1 text-xs font-medium text-violet-600">
              #FB-{feedbackId}
            </p>
          </div>

          <button
            type="button"
            onClick={closeModal}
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

        {/* FEEDBACK INFORMATION */}

        <div className="mb-5 grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-4">
          <div>
            <p className="text-xs text-gray-400">
              User ID
            </p>
            <p className="text-sm font-semibold text-gray-800">
              {feedback?.userId ?? "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-400">
              Type
            </p>
            <p className="text-sm font-semibold capitalize text-gray-800">
              {feedback?.type || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-400">
              Category
            </p>
            <p className="text-sm font-semibold text-gray-800">
              {feedback?.category || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-400">
              Rating
            </p>

            <div className="mt-1 flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <Star
                  key={value}
                  className={`h-4 w-4 ${
                    value <= Number(feedback?.rating || 0)
                      ? "fill-amber-400 text-amber-400"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-400">
              Status
            </p>
            <p className="text-sm font-semibold capitalize text-gray-800">
              {String(feedback?.status || "—").replace(
                /_/g,
                " "
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-400">
              Priority
            </p>
            <p className="text-sm font-semibold capitalize text-gray-800">
              {feedback?.priority || "—"}
            </p>
          </div>
        </div>

        {/* SUBJECT */}

        <div className="mb-5">
          <p className="text-xs font-semibold text-gray-500">
            Subject
          </p>

          <p className="mt-1 text-sm text-gray-800">
            {feedback?.subject || "—"}
          </p>
        </div>

        {/* MESSAGE */}

        <div className="mb-5">
          <p className="text-xs font-semibold text-gray-500">
            Message
          </p>

          <p className="mt-1 whitespace-pre-wrap text-sm text-gray-600">
            {feedback?.message || "—"}
          </p>
        </div>

        {/* UPDATE STATUS */}

        <form
          onSubmit={handleStatusUpdate}
          className="mb-5 space-y-3 border-t border-gray-100 pt-5"
        >
          <h3 className="text-sm font-bold text-gray-800">
            Update Feedback Status
          </h3>

          <div>
            <label
              htmlFor="edit-feedback-status"
              className="mb-1 block text-xs font-semibold text-gray-600"
            >
              Status
            </label>

            <select
              id="edit-feedback-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value)
              }
              className={inputClass}
            >
              <option value="open">Open</option>
              <option value="in_progress">
                In Progress
              </option>
              <option value="resolved">
                Resolved
              </option>
              <option value="closed">
                Closed
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-resolution-note"
              className="mb-1 block text-xs font-semibold text-gray-600"
            >
              Resolution Note
            </label>

            <textarea
              id="edit-resolution-note"
              rows={3}
              value={resolutionNote}
              onChange={(event) =>
                setResolutionNote(event.target.value)
              }
              placeholder="Enter resolution note"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={actionLoading}
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {actionLoading && submittedAction === "status"
              ? "Saving..."
              : "Save Status"}
          </button>
        </form>

        {/* ASSIGN ADMIN */}

        <form
          onSubmit={handleAssignAdmin}
          className="mb-5 space-y-3 border-t border-gray-100 pt-5"
        >
          <h3 className="text-sm font-bold text-gray-800">
            Assign Feedback to Admin
          </h3>

          <div>
            <label
              htmlFor="edit-assigned-admin"
              className="mb-1 block text-xs font-semibold text-gray-600"
            >
              Admin ID
            </label>

            <input
              id="edit-assigned-admin"
              type="number"
              min="1"
              required
              value={assignedToId}
              onChange={(event) =>
                setAssignedToId(event.target.value)
              }
              placeholder="Enter Admin ID"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={actionLoading}
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {actionLoading && submittedAction === "assigned"
              ? "Assigning..."
              : "Assign Admin"}
          </button>
        </form>

        {/* UPDATE PRIORITY */}

        <form
          onSubmit={handlePriorityUpdate}
          className="space-y-3 border-t border-gray-100 pt-5"
        >
          <h3 className="text-sm font-bold text-gray-800">
            Set Feedback Priority
          </h3>

          <div>
            <label
              htmlFor="edit-feedback-priority"
              className="mb-1 block text-xs font-semibold text-gray-600"
            >
              Priority
            </label>

            <select
              id="edit-feedback-priority"
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value)
              }
              className={inputClass}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={actionLoading}
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {actionLoading && submittedAction === "priority"
              ? "Saving..."
              : "Save Priority"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default FeedbackEditfrom;
