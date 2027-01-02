import React, { useEffect, useState } from "react";
import axios from "axios";
import { X } from "lucide-react";
import { offerUrl } from "../../api/OffersApi";

// Mirrors OFFER_STATUS_TRANSITIONS in the backend.
export const TRANSITIONS = {
  DRAFT: ["SCHEDULED", "ACTIVE"],
  SCHEDULED: ["ACTIVE", "PAUSED"],
  ACTIVE: ["PAUSED", "EXPIRED"],
  PAUSED: ["ACTIVE", "EXPIRED"],
  EXPIRED: [],
};

// The backend derives status from dates, so hide moves the dates would override.
const allowedFor = (offer) => {
  const future = offer.startAt && new Date(offer.startAt) > new Date();
  return (TRANSITIONS[offer.status] || []).filter((next) =>
    future ? next !== "ACTIVE" : next !== "SCHEDULED"
  );
};

export const ConfirmModal = ({ title, message, withNote, busy, onConfirm, onCancel }) => {
  const [note, setNote] = useState("");
  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
        <h3 className="text-base font-semibold text-slate-800">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{message}</p>
        {withNote && (
          <input
            value={note}
            maxLength={300}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note (optional)"
            className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        )}
        <div className="mt-4 flex justify-end gap-3">
          <button onClick={onCancel} disabled={busy} className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600">
            Cancel
          </button>
          <button onClick={() => onConfirm(note)} disabled={busy} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-60">
            {busy ? "Please wait..." : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
};

const show = (v) => (v === null || v === undefined || v === "" ? "-" : String(v));
const date = (v) => (v ? new Date(v).toLocaleString() : "-");

const OfferDetails = ({ publicId, onClose, onChanged }) => {
  const [offer, setOffer] = useState(null);
  const [error, setError] = useState("");
  const [next, setNext] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    axios
      .get(offerUrl(publicId))
      .then((res) => setOffer(res.data?.data))
      .catch((err) => setError(err.response?.data?.message || "Unable to load offer"));

  useEffect(() => {
    load();
  }, [publicId]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeStatus = async (note) => {
    setBusy(true);
    setError("");
    try {
      await axios.patch(`${offerUrl(publicId)}/status`, { status: next, note });
      await load();
      onChanged();
    } catch (err) {
      setError(err.response?.data?.message || "Status change failed");
    }
    setBusy(false);
    setNext(null);
  };

  const a = offer?.analytics || {};
  const rows = offer
    ? [
        ["Status", offer.status],
        ["Display code", offer.displayCode],
        ["Coupon code", offer.couponCode],
        ["Offer type", offer.offerType],
        ["Discount", `${offer.discountType} ${offer.discountValue}`],
        ["Applicable plans", offer.applicableToAll ? "All plans" : `Plan IDs: ${offer.applicablePlanIds.join(", ")}`],
        ["Minimum purchase", offer.minPurchaseAmount],
        ["Max redemptions", offer.maxRedemptions],
        ["Max per user", offer.maxRedemptionsPerUser],
        ["Starts", date(offer.startAt)],
        ["Ends", date(offer.endAt)],
        ["Created", `${date(offer.createdAt)} by ${offer.createdBy?.fullName || "-"}`],
        ["Updated", `${date(offer.updatedAt)} by ${offer.updatedBy?.fullName || "-"}`],
        ["Views", a.viewsCount],
        ["Clicks", a.clicksCount],
        ["Redemptions", a.redemptionsCount],
        ["Revenue", a.revenueGenerated],
        ["Bonus coins", a.bonusCoinsIssued],
        ["Conversion", `${a.conversionRate ?? 0}%`],
        ["ROI", `${a.roi ?? 0}x`],
      ]
    : [];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">{offer?.name || "Offer details"}</h2>
            <p className="text-xs text-slate-400">{offer?.description}</p>
          </div>
          <button onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        {!offer && !error && <p className="text-sm text-slate-400">Loading...</p>}

        {offer && (
          <>
            {offer.bannerImageUrl && (
              <img src={offer.bannerImageUrl} alt={offer.name} className="mb-4 h-36 w-full rounded-xl object-cover" />
            )}
            <div className="grid grid-cols-2 gap-3">
              {rows.map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-slate-400">{label}</p>
                  <p className="text-sm text-slate-700">{show(value)}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              {allowedFor(offer).map((status) => (
                <button data-manage key={status} onClick={() => setNext(status)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">
                  Set {status}
                </button>
              ))}
            </div>

            <h3 className="mb-2 mt-5 text-sm font-medium text-slate-700">Audit History</h3>
            {offer.auditLogs.length === 0 && <p className="text-xs text-slate-400">No history</p>}
            {offer.auditLogs.map((log) => (
              <div key={log.id} className="border-t border-slate-100 py-2">
                <p className="text-xs font-medium text-slate-700">{log.action.replaceAll("_", " ")}</p>
                <p className="text-xs text-slate-400">{log.note}</p>
                <p className="text-[10px] text-slate-400">
                  {log.performedBy?.fullName} · {date(log.createdAt)}
                </p>
              </div>
            ))}
          </>
        )}
      </div>

      {next && (
        <ConfirmModal title="Change status" message={`Set this offer to ${next}?`} withNote busy={busy} onConfirm={changeStatus} onCancel={() => setNext(null)} />
      )}
    </div>
  );
};

export default OfferDetails;
