import React from "react";
import {
  X, Flag, History, MapPin, CheckCircle2, Circle, Trash2, BarChart2,
} from "lucide-react";
import Card from "../../components/ui/Card";

/**
 * Full detail modal for a single verification request (UserVerification table).
 * Mirrors the reference design: header with Flag/History actions, identity +
 * risk block, personal/document info grid, evidence thumbnails, face-match
 * AI result, OCR extraction + system checklist, and footer decision actions.
 *
 * Purely presentational — same pattern as UserDetailsModal.jsx: open/close
 * state and which request is selected live in UserVerification.jsx, not here.
 */
function VerificationDetailModal({ request, onClose }) {
  if (!request) return null;

  // Fallbacks below only cover fields the current mock row doesn't carry yet
  // (photo, location, dob, nationality, expiry, faceMatch, ocr, checklist) —
  // once verification.service.js returns these for real, the fallback
  // branch simply never triggers.
  const photo = request.photo || null;
  const initials = request.avatar || request.name?.slice(0, 2).toUpperCase();
  const location = request.location || "—";
  const dob = request.dob || "—";
  const nationality = request.nationality || "—";
  const expiry = request.expiry || "—";
  const faceMatchPercent = request.faceMatchPercent ?? 96;
  const ocr = request.ocr || [
    { label: "Name", value: "MATCHED" },
    { label: "Address", value: "MATCHED" },
    { label: "Doc Num", value: "CONFIRMED" },
  ];
  const checklist = request.checklist || [
    { label: "ID Authenticity", done: true },
    { label: "Face Liveness", done: true },
    { label: "Sanction List Check", done: false },
  ];
  const evidence = request.evidence || [
    { label: "Selfie", tag: "HIGH QUALITY", img: request.selfieImg },
    { label: "ID Front", tag: "READABLE", img: request.idFrontImg },
    { label: "ID Back", tag: "SHARP FOCUS", img: request.idBackImg },
  ];

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-6">
        <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md p-1 text-gray-400 hover:bg-gray-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
              <div>
                <h2 className="text-base font-semibold text-gray-800">Verification Detail</h2>
                <p className="text-xs text-gray-400">Request ID: {request.id}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-100"
              >
                <Flag className="h-3.5 w-3.5" /> Flag User
              </button>
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <History className="h-3.5 w-3.5" /> History
              </button>
            </div>
          </div>

          <div className="space-y-5 p-6">
            {/* Identity + risk */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {photo ? (
                  <img src={photo} alt={request.name} className="h-14 w-14 rounded-full object-cover" />
                ) : (
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-base font-semibold text-indigo-600">
                    {initials}
                  </span>
                )}
                <div>
                  <h3 className="text-base font-bold text-gray-800">{request.name}</h3>
                  <p className="flex items-center gap-1 text-xs text-gray-400">
                    <MapPin className="h-3.5 w-3.5" /> {location}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-600">
                      IDENTITY VERIFIED
                    </span>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500">
                      LOKALFRND PRO
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex-shrink-0 rounded-2xl border border-gray-100 px-4 py-3 text-center">
                <p className="text-xs text-gray-400">Risk Level</p>
                <p className="text-lg font-bold" style={{ color: request.riskColor }}>
                  {request.riskPercent}%
                </p>
                <p className="text-[11px] font-medium uppercase" style={{ color: request.riskColor }}>
                  {request.risk}
                </p>
              </div>
            </div>

            {/* Personal / document info */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Card className="!p-4">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                  Personal Information
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Full Name</span>
                    <span className="font-medium text-gray-700">{request.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Date of Birth</span>
                    <span className="font-medium text-gray-700">{dob}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Nationality</span>
                    <span className="font-medium text-gray-700">{nationality}</span>
                  </div>
                </div>
              </Card>

              <Card className="!p-4">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                  Document Details
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Doc Type</span>
                    <span className="font-medium text-gray-700">{request.docType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">ID Number</span>
                    <span className="font-medium text-gray-700">{request.docId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Expiry Date</span>
                    <span className="font-medium text-emerald-600">{expiry}</span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Evidence & documentation */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Evidence &amp; Documentation
              </h4>
              <div className="grid grid-cols-3 gap-3">
                {evidence.map((e) => (
                  <div key={e.label} className="text-center">
                    <div className="mb-1.5 flex h-28 w-full items-center justify-center overflow-hidden rounded-xl bg-gray-900">
                      {e.img ? (
                        <img src={e.img} alt={e.label} className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-[11px] text-gray-400">{e.label}</span>
                      )}
                    </div>
                    <p className="flex items-center justify-center gap-1 text-[11px] font-medium text-emerald-600">
                      <CheckCircle2 className="h-3 w-3" /> {e.tag}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Face match AI result */}
            <div className="flex items-center gap-4 rounded-2xl bg-indigo-50/60 p-4">
              <div className="relative flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full border-4 border-indigo-500">
                <span className="text-sm font-bold text-indigo-600">{faceMatchPercent}%</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-indigo-700">Face Match AI Result</p>
                <p className="text-xs text-gray-500">
                  Live Selfie matches ID Photo with high confidence.
                </p>
              </div>
              <button
                type="button"
                className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-white text-indigo-500 shadow-sm"
                aria-label="View match details"
              >
                <BarChart2 className="h-4 w-4" />
              </button>
            </div>

            {/* OCR extraction + checklist */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                  OCR Extraction
                </p>
                <div className="space-y-2 border-t border-gray-100 pt-2 text-sm">
                  {ocr.map((o) => (
                    <div key={o.label} className="flex justify-between">
                      <span className="text-gray-400">{o.label}</span>
                      <span className="font-semibold text-emerald-600">{o.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                  System Checklist
                </p>
                <div className="space-y-2 border-t border-gray-100 pt-2 text-sm">
                  {checklist.map((c) => (
                    <div key={c.label} className="flex items-center gap-2">
                      {c.done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Circle className="h-4 w-4 text-gray-300" />
                      )}
                      <span className={c.done ? "text-gray-700" : "text-gray-400"}>{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer actions */}
          <div className="sticky bottom-0 flex gap-3 border-t border-gray-100 bg-white p-4">
            <button
              type="button"
              className="flex-1 rounded-xl bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Approve User
            </button>
            <button
              type="button"
              className="flex-1 rounded-xl border border-gray-200 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Request Re-submit
            </button>
            <button
              type="button"
              className="flex h-9 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-rose-500 hover:bg-rose-100"
              aria-label="Delete request"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default VerificationDetailModal;