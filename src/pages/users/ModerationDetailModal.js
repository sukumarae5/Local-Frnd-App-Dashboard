import React from "react";
import { X, Download, CheckCircle2, XCircle } from "lucide-react";
import Card from "../../components/ui/Card";

/**
 * Slide-in moderation panel for a single row on the Blocked Users page.
 * Mirrors the reference design: avatar + name + status header, quick
 * actions (View Full Profile / Update Block), a block-details grid, an
 * appeal section (when one exists), a moderation timeline, and footer
 * actions (Download Audit / Review Appeal).
 *
 * Purely presentational — same pattern as the other detail modals in
 * this app: open/close state and which row is selected both live in
 * BlockedUsers.jsx, not here.
 */
function ModerationDetailModal({ user, onClose, onAction, busy }) {
  if (!user) return null;

  const statusTone = {
    "Temporarily Suspended": "text-amber-600",
    "Permanently Banned": "text-rose-600",
  };

  // Fallbacks below only cover fields the current mock row doesn't carry
  // yet (photo, blockedBy, expiry, appeal, timeline) — once
  // moderation.service.js returns these for real, the fallback branch
  // simply never triggers.
  const photo = user.photo || null;
  const initials = user.avatar || user.name?.slice(0, 2).toUpperCase();
  const blockedBy = user.blockedBy || "—";
  const expiry = user.expiry || "—";
  const timeline = user.timeline || [
    { label: `${user.blockType === "PERMANENT" ? "Account Banned" : "Account Suspended"}`, meta: user.blockDate },
  ];

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="fixed inset-y-0 right-0 z-50 w-full max-w-sm overflow-y-auto bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <p className="flex items-center gap-1 text-xs text-gray-400">
            Dashboard <span className="mx-0.5">›</span> User Management <span className="mx-0.5">›</span>
            <span className="font-medium text-gray-700">Blocked Users</span>
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="border-b border-gray-100 px-6 py-2">
          <h2 className="text-sm font-semibold text-gray-800">Moderation Detail</h2>
        </div>

        <div className="space-y-5 p-6">
          {/* Identity block */}
          <div className="flex flex-col items-center text-center">
            {photo ? (
              <img src={photo} alt={user.name} className="h-16 w-16 rounded-full object-cover" />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-lg font-semibold text-indigo-600">
                {initials}
              </span>
            )}
            <h3 className="mt-3 text-base font-bold text-gray-800">{user.name}</h3>
            <p className="text-xs text-gray-400">User ID: {user.userId}</p>
            <p className={`mt-1 text-xs font-medium ${statusTone[user.status] || "text-gray-500"}`}>
              Status: {user.status}
            </p>
          </div>

          {/* Quick actions */}
          <div className="flex gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => onAction("unblock")}
              className="flex-1 rounded-xl border border-gray-200 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              {user.status === "suspended" ? "Unsuspend" : "Unblock"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onAction("update")}
              className="flex-1 rounded-xl bg-rose-600 py-2 text-sm font-medium text-white hover:bg-rose-700"
            >
              Update Block
            </button>
          </div>

          {/* Block details */}
          <div>
            <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
              Block Details
            </h4>
            <Card className="!p-4">
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Reason</span>
                  <span className="font-medium text-gray-700">{user.reason}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Blocked By</span>
                  <span className="font-medium text-gray-700">{blockedBy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Block Date</span>
                  <span className="font-medium text-gray-700">{user.blockDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Expiry</span>
                  <span className="font-medium text-rose-600">{expiry}</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Appeal section */}
          {user.appeal && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                  Appeal Section
                </h4>
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-600">
                  PENDING REVIEW
                </span>
              </div>
              <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-3">
                <p className="text-sm italic text-gray-600">&ldquo;{user.appeal}&rdquo;</p>
              </div>
              <div className="mt-3 flex gap-3">
                <button
                  type="button"
              disabled={busy}
              onClick={() => onAction("accepted")}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 py-2 text-sm font-medium text-emerald-600 hover:bg-emerald-100"
                >
                  <CheckCircle2 className="h-4 w-4" /> Accept Appeal
                </button>
                <button
                  type="button"
              disabled={busy}
              onClick={() => onAction("rejected")}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2 text-sm font-medium text-rose-600 hover:bg-rose-100"
                >
                  <XCircle className="h-4 w-4" /> Reject
                </button>
              </div>
            </div>
          )}

          {/* Moderation timeline */}
          <div>
            <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
              Moderation Timeline
            </h4>
            <div className="space-y-3 border-t border-gray-100 pt-3">
              {timeline.map((t, i) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-indigo-500" />
                  <div>
                    <p className="font-medium text-gray-700">{t.label}</p>
                    <p className="text-xs text-gray-400">{t.meta}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="sticky bottom-0 flex gap-3 border-t border-gray-100 bg-white p-4">
          <button
            type="button"
              disabled={busy}
              onClick={() => onAction("audit")}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Download className="h-4 w-4" /> Download Audit
          </button>
          
        </div>
      </aside>
    </>
  );
}

export default ModerationDetailModal;