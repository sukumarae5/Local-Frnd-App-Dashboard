import React, { useEffect, useState } from "react";
import axios from "axios";

const API = `${process.env.REACT_APP_API}/api/plans/subscriptions/list`;
const day = (v) => (v ? new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");

// One screen for both menu entries: current plans, and holders of premium plans.
export default function SubscriptionList({ title, subtitle, filters }) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ subscriptions: [], pagination: { total: 0, totalPages: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const key = JSON.stringify(filters);

  useEffect(() => setPage(1), [key]);

  useEffect(() => {
    let live = true;
    setLoading(true);
    setError("");
    axios
      .get(API, { params: { ...JSON.parse(key), page, limit: 10 } })
      .then((res) => live && setData(res.data.data))
      .catch((err) => live && setError(err.response?.data?.message || "Unable to load subscriptions"))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [key, page, refresh]);

  const { subscriptions: rows, pagination } = data;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">{title}</h1>
          <p className="text-sm text-slate-500">
            {subtitle} · {pagination.total.toLocaleString("en-IN")} in total
          </p>
        </div>
        <button onClick={() => setRefresh((v) => v + 1)} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600">
          Refresh
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500">
            <tr>
              {["User", "Plan", "Paid", "Coupon", "Started", "Valid until", "Status"].map((h) => (
                <th key={h} className="px-4 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(loading || error || rows.length === 0) && (
              <tr>
                <td colSpan={7} className={`px-4 py-10 text-center ${error ? "text-red-600" : "text-slate-400"}`}>
                  {loading ? "Loading..." : error || "No subscriptions found"}
                </td>
              </tr>
            )}
            {!loading &&
              !error &&
              rows.map((s) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{s.userName || "Unnamed user"}</p>
                    <p className="text-xs text-slate-400">{s.userDisplayCode}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{s.plan?.displayName || "—"}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {s.pricePaid === null ? "—" : `₹${Number(s.pricePaid).toLocaleString("en-IN")}`}
                  </td>
                  <td className="px-4 py-3">
                    {s.couponCode ? (
                      <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600">{s.couponCode}</span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{day(s.startedAt)}</td>
                  <td className="px-4 py-3 text-slate-500">{day(s.expiresAt)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        s.isRefunded ? "bg-red-50 text-red-600" : s.isCurrent ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {s.isRefunded ? "Refunded" : s.isCurrent ? "Current" : "Replaced"}
                    </span>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-end gap-3 text-sm text-slate-500">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="disabled:opacity-40">
          Prev
        </button>
        <span>
          Page {page} of {Math.max(1, pagination.totalPages)}
        </span>
        <button disabled={page >= pagination.totalPages} onClick={() => setPage(page + 1)} className="disabled:opacity-40">
          Next
        </button>
      </div>
    </div>
  );
}
