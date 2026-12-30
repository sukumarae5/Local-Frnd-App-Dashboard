import React from "react";
import { duration, when } from "./callUtils";

export default function CallDetailModal({ call, onClose }) {
  const rows = [
    ["Session ID", call.sessionPublicId], ["Caller", call.callerName], ["Receiver / RJ", call.receiverName],
    ["Type", call.callType], ["Mode", call.callMode], ["Status", call.status],
    ["Created", when(call.createdAt)], ["Accepted", when(call.acceptedAt)], ["Started", when(call.startedAt)],
    ["Ended", when(call.endedAt)], ["Duration", duration(call.durationSecs)], ["Coins spent", call.coinsSpent],
    ["RJ rings earned", call.earningsAmount], ["Coins per minute", call.coinRatePerMinute],
    ["Rings per minute", call.rjEarnRatePerMinute], ["End reason", call.endReason], ["Ended by", call.endedBy],
    ["Rating", call.review?.rating], ["Review", call.review?.comment],
  ].filter(([, value]) => value != null && value !== "-");

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex justify-between">
          <h2 className="text-lg font-semibold text-gray-800">Call Details</h2>
          <button type="button" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-gray-400">{label}</dt>
              <dd className="break-words font-semibold text-gray-700">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}