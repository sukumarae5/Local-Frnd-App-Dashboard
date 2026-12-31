import { useCallback, useEffect, useState } from "react";
import axios from "axios";

const base = `${process.env.REACT_APP_API}/api/withdrawals`;
const errorText = (err) => err.response?.data?.message || err.message;

export const money = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;
export const count = (v) => (v === undefined ? "—" : Number(v).toLocaleString("en-IN"));
export const when = (v) => (v ? new Date(v).toLocaleString("en-IN") : "—");
export const label = (v) => (v ? v.replaceAll("_", " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : "—");
export const riskLevel = (score) => (score >= 70 ? "HIGH" : score >= 40 ? "MEDIUM" : "LOW");

// Shared list + detail + actions for the three withdrawal pages.
export default function useWithdrawals(status, params) {
  const [data, setData] = useState({ withdrawals: [], stats: {}, pagination: { total: 0 } });
  const [selected, setSelected] = useState(null);
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const key = JSON.stringify(params);

  useEffect(() => {
    let live = true;
    axios
      .get(base, { params: { status, ...JSON.parse(key) } })
      .then((res) => live && setData(res.data.data))
      .catch((err) => live && alert(errorText(err)));
    return () => {
      live = false;
    };
  }, [status, key, version]);

const select = useCallback(async (item) => {
  if (!item) {
    setSelected(null);
    return;
  }

  try {
    console.log("Selected withdrawal:", item);
    console.log("Fetching details:", `${base}/${item.id}`);

    const res = await axios.get(`${base}/${item.id}`);

    console.log("Withdrawal detail response:", res.data);

    const details = res.data?.data || {};

    setSelected({
      ...item,
      ...details,
      rj: {
        ...(item.rj || {}),
        ...(details.rj || {}),
      },
    });
  } catch (err) {
    console.error("Withdrawal details API failed:", {
      url: `${base}/${item.id}`,
      status: err.response?.status,
      response: err.response?.data,
      message: err.message,
    });

    alert(errorText(err));
  }
}, []);

  const act = async (request) => {
    setBusy(true);
    try {
      await request();
      setSelected(null);
    } catch (err) {
      alert(errorText(err));
    }
    setBusy(false);
    setVersion((v) => v + 1);
  };

  const approve = (r) => {
    if (window.confirm(`Approve ${money(r.amount)} for ${r.rj.fullName}?`)) act(() => axios.patch(`${base}/${r.id}/approve`));
  };
  const reject = (r) => {
    const codes = ["FRAUD_DETECTED", "KYC_FAILED", "BANK_VERIFICATION_FAILED", "DUPLICATE_REQUEST", "OTHER"];
    const choice = window.prompt(`Rejection type:\n${codes.map((c, i) => `${i + 1}. ${label(c)}`).join("\n")}\nEnter 1-5`);
    const rejectionCode = codes[Number(choice) - 1];
    if (!rejectionCode) return;
    const rejectionReason = window.prompt("Reason shown to the RJ")?.trim();
    if (rejectionReason) act(() => axios.patch(`${base}/${r.id}/reject`, { rejectionCode, rejectionReason }));
  };
  const markPaid = (r) => {
    const paymentReference = window.prompt(`Sent ${money(r.amount)} to ${r.vpa}? Enter the payment reference (UTR)`)?.trim();
    if (paymentReference) act(() => axios.patch(`${base}/${r.id}/mark-paid`, { paymentReference }));
  };
  const markFailed = (r) => {
    const failureReason = window.prompt("Why did the payment fail? The amount goes back to the RJ wallet.")?.trim();
    if (failureReason) act(() => axios.patch(`${base}/${r.id}/mark-failed`, { failureReason }));
  };
  const dismissAppeal = (r) => {
    if (window.confirm("Dismiss this appeal?")) act(() => axios.post(`${base}/${r.id}/appeal/dismiss`));
  };
  const overrule = (r) => {
    if (window.confirm("Overrule the rejection and approve this payout?")) act(() => axios.post(`${base}/${r.id}/appeal/approve-overrule`));
  };

  return { ...data, items: data.withdrawals, selected, select, busy, approve, reject, markPaid, markFailed, dismissAppeal, overrule };
}
