import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import routePaths from "../../routes/routePaths";

// Where each kind of waiting work is handled. Kinds without a screen are shown without a link.
const SCREENS = {
  rjApplications: routePaths.PENDING_APPROVAL,
  payoutRequests: routePaths.WITHDRAW_PENDING,
  payoutsAwaitingPayment: routePaths.WITHDRAW_APPROVED,
  payoutAppeals: routePaths.WITHDRAW_REJECTED,
  openFeedback: routePaths.USER_FEEDBACK,
};

export default function NeedsAttention() {
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    const load = () =>
      axios
        .get(`${process.env.REACT_APP_API}/api/admin/dashboard/pending-actions`)
        .then((res) => {
          if (!live) return;
          setItems(res.data.data.items.filter((item) => item.count > 0));
          setFailed(false);
        })
        .catch(() => live && setFailed(true));
    load();
    const timer = setInterval(load, 60000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h3 className="mb-3 font-semibold text-gray-800">Needs attention</h3>
      {failed && <p className="text-sm text-red-600">Could not load pending work.</p>}
      {!failed && !items && <p className="text-sm text-gray-400">Loading...</p>}
      {!failed && items?.length === 0 && <p className="text-sm text-emerald-600">Nothing is waiting. You are all caught up.</p>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {!failed &&
          items?.map((item) => {
            const body = (
              <>
                <p className="text-2xl font-bold text-amber-600">{item.count}</p>
                <p className="text-xs text-gray-500">{item.label}</p>
              </>
            );
            const box = "rounded-xl border border-amber-100 bg-amber-50/60 p-3";
            return SCREENS[item.key] ? (
              <Link key={item.key} to={SCREENS[item.key]} className={`${box} hover:border-amber-300`}>
                {body}
              </Link>
            ) : (
              <div key={item.key} className={box}>
                {body}
              </div>
            );
          })}
      </div>
    </div>
  );
}
