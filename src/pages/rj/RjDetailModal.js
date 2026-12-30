import React from "react";
import { X, Star, PenLine, Ban } from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, Cell } from "recharts";
import Card from "../../components/ui/Card";

/**
 * Slide-in detail panel for a single row on the All RJs page.
 * Mirrors the reference design: "RJ Details" header with close button,
 * avatar + online-status block with rating, two quick-stat boxes, a
 * 7-day call trends bar chart, recent wallet activity, three summary
 * lines, and footer actions (Edit Profile / Suspend RJ).
 *
 * Purely presentational — same pattern as the other detail modals in
 * this app: open/close state and which row is selected both live in
 * AllRj.jsx, not here.
 */
function RjDetailModal({ rj, onClose, onEdit, onToggleSuspend }) {
  if (!rj) return null;

  const activityTone = {
    "+": "text-emerald-600",
    "-": "text-rose-600",
  };

  // Fallbacks below only cover fields the current mock row doesn't carry
  // yet (photo, online, rating, topPerformer, totalCalls, monthlyEarnings,
  // callTrends, walletActivities, avgCallDuration, completionRate,
  // lastCall) — once rj.service.js returns these for real, the fallback
  // branch simply never triggers.
  const photo = rj.photo || null;
  const initials = rj.avatar || rj.name?.slice(0, 2).toUpperCase();
  const online = rj.online ?? true;
  const rating = rj.rating ?? "—";
  const totalCalls = rj.totalCalls ?? "—";
  const monthlyEarnings = rj.monthlyEarnings ?? "—";
  const callTrends = rj.callTrends || [3, 5, 4, 7, 6, 8, 5].map((v, i) => ({ i, v }));
  const walletActivities = rj.walletActivities || [];
  const avgCallDuration = rj.avgCallDuration || "—";
  const completionRate = rj.completionRate || "—";
  const lastCall = rj.lastCall || "—";

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-white shadow-xl">
        {/* Header — fixed top bar, does not scroll with content */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-100 bg-gray-50 px-6 py-4">
          <h2 className="text-base font-semibold text-gray-800">RJ Details</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Identity block */}
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              {photo ? (
                <img src={photo} alt={rj.name} className="h-20 w-20 rounded-2xl object-cover" />
              ) : (
                <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-50 text-xl font-semibold text-indigo-600">
                  {initials}
                </span>
              )}
              {online && (
                <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-500" />
              )}
            </div>
            <h3 className="mt-3 text-base font-bold text-gray-800">{rj.name}</h3>
            <p className="text-xs text-indigo-500">{rj.rjId}</p>
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-gray-600">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {rating} Stars
              {rj.topPerformer && <span className="text-gray-400">· Top Performer</span>}
            </p>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="!p-3 text-center">
              <p className="text-[10px] uppercase tracking-wide text-gray-400">Total Calls</p>
              <p className="mt-1 text-sm font-bold text-gray-800">{totalCalls}</p>
            </Card>
            <Card className="!p-3 text-center">
              <p className="text-[10px] uppercase tracking-wide text-gray-400">Monthly Earnings</p>
              <p className="mt-1 text-sm font-bold text-gray-800">{monthlyEarnings}</p>
            </Card>
          </div>

          {/* Call trends */}
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Rings</h4>
            <div className="grid grid-cols-2 gap-2">
              {[["Total earned", rj.rings?.earned], ["In wallet", rj.rings?.inWallet], ["Converted", rj.rings?.converted], ["Wallet (₹)", rj.rings?.walletAmount]].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-indigo-50/60 p-3">
                  <p className="text-xs text-gray-400">{label}</p>
                  <p className="text-base font-bold text-gray-800">{value?.toLocaleString("en-IN") ?? "—"}</p>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-gray-500">Interests: {rj.category}</p>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                Call Trends (7 Days)
              </h4>
            </div>
            <div className="h-20 rounded-xl bg-indigo-50/60 p-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={callTrends}>
                  <Bar dataKey="v" radius={[4, 4, 0, 0]}>
                    {callTrends.map((_, i) => (
                      <Cell key={i} fill={i === callTrends.length - 2 ? "#4f46e5" : "#c7d2fe"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent wallet activities */}
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
              Recent Wallet Activities
            </h4>
            <div className="space-y-2.5 border-t border-gray-100 pt-3">
              {walletActivities.map((a, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="text-gray-700">{a.label}</p>
                    <p className="text-xs text-gray-400">{a.date}</p>
                  </div>
                  <span className={`font-semibold ${activityTone[a.amount?.[0]] || "text-gray-700"}`}>
                    {a.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Summary lines */}
          <div className="space-y-2.5 border-t border-gray-100 pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Avg Call Duration</span>
              <span className="font-medium text-gray-700">{avgCallDuration}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Completion Rate</span>
              <span className="font-medium text-gray-700">{completionRate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Last Call</span>
              <span className="font-medium text-gray-700">{lastCall}</span>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="sticky bottom-0 flex gap-3 border-t border-gray-100 bg-white p-4">
          <button onClick={onEdit}
            type="button"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <PenLine className="h-4 w-4" /> Edit Profile
          </button>
          <button onClick={onToggleSuspend}
            type="button"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2 text-sm font-medium text-rose-600 hover:bg-rose-100"
          >
            <Ban className="h-4 w-4" /> {rj.status === "suspended" ? "Activate RJ" : "Suspend RJ"}
          </button>
        </div>
      </aside>
    </>
  );
}

export default RjDetailModal;