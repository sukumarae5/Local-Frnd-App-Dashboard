import React from "react";
import {
  X, Wifi, BatteryMedium, Globe, Monitor, PhoneCall,
} from "lucide-react";
import Card from "../../components/ui/Card";

/**
 * Slide-in telemetry panel for a single Live Activity Feed entry
 * (UserActivity page). Mirrors the reference design: avatar + name +
 * session status header, a device-specs grid, an activity timeline,
 * a login-history list, and two footer actions (Terminate Session /
 * Full Profile).
 *
 * Purely presentational — same pattern as UserDetailsModal /
 * VerificationDetailModal: open/close state and which feed entry is
 * selected both live in UserActivity.jsx, not here.
 */
function UserTelemetryModal({ entry, onClose, onEndSession, onProfile }) {
  if (!entry) return null;

  // Fallbacks below only cover fields the current mock feed row doesn't
  // carry yet (photo, userId, session, ip, osBrowser, battery, connection,
  // timeline, loginHistory) — once activity.service.js returns these for
  // real, the fallback branch simply never triggers.
  const photo = entry.photo || null;
  const initials = entry.avatar || entry.name?.slice(0, 2).toUpperCase();
  const userId = entry.userId || "—";
  const sessionLabel = entry.session || "Active Session";
  const ip = entry.ip || "—";
  const osBrowser = entry.osBrowser || entry.meta || "—";
  const battery = entry.battery || "—";
  const connection = entry.connection || "—";
  const timeline = entry.timeline || [
    { label: entry.action || "Activity", meta: entry.time || "", icon: PhoneCall },
  ];
  const loginHistory = entry.loginHistory || [
    { location: entry.location || "—", meta: entry.time || "", result: "SUCCESS" },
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
          <h2 className="text-base font-semibold text-gray-800">User Telemetry</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Identity block */}
          <div className="flex items-center gap-3">
            {photo ? (
              <img src={photo} alt={entry.name} className="h-12 w-12 rounded-full object-cover" />
            ) : (
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-600">
                {initials}
              </span>
            )}
            <div>
              <h3 className="text-sm font-semibold text-gray-800">{entry.name}</h3>
              <p className="text-xs text-indigo-500">ID: {userId}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-emerald-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> {sessionLabel}
              </p>
            </div>
          </div>

          {/* Device specs */}
          <div>
            <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
              Device Specs
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <Card className="!p-3">
                <p className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-gray-400">
                  <Globe className="h-3 w-3" /> IP Address
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-800">{ip}</p>
              </Card>
              <Card className="!p-3">
                <p className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-gray-400">
                  <Monitor className="h-3 w-3" /> OS / Browser
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-800">{osBrowser}</p>
              </Card>
              <Card className="!p-3">
                <p className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-gray-400">
                  <BatteryMedium className="h-3 w-3" /> Battery
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-800">{battery}</p>
              </Card>
              <Card className="!p-3">
                <p className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-gray-400">
                  <Wifi className="h-3 w-3" /> Connection
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-800">{connection}</p>
              </Card>
            </div>
          </div>

          {/* Activity timeline */}
          <div>
            <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
              Activity Timeline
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

          {/* Login history */}
          <div>
            <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
              Login History
            </h4>
            <div className="space-y-3 border-t border-gray-100 pt-3">
              {loginHistory.map((l, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-gray-700">{l.location}</p>
                    <p className="text-xs text-gray-400">{l.meta}</p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-600">{l.result}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="sticky bottom-0 flex gap-3 border-t border-gray-100 bg-white p-4">
          <button onClick={onEndSession} disabled={!entry.sessionId}
            type="button"
            className="flex-1 rounded-xl border border-rose-200 bg-rose-50 py-2 text-sm font-medium text-rose-600 hover:bg-rose-100"
          >
            Terminate Session
          </button>
          <button onClick={onProfile}
            type="button"
            className="flex-1 rounded-xl bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Full Profile
          </button>
        </div>
      </aside>
    </>
  );
}

export default UserTelemetryModal;