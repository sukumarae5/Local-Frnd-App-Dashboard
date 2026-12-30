import React, { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { USERS } from "../../api/UsersApi";
import Card from "../../components/ui/Card";

const TABS = [["", "All Users"], ["unverified", "Unverified"], ["pending", "Pending"], ["verified", "Verified"]];
const CARDS = ["Total Users", "Unverified Users", "Pending Verification", "Verified Users"];
const TONES = { verified: "bg-emerald-50 text-emerald-600", pending: "bg-amber-50 text-amber-600", unverified: "bg-gray-100 text-gray-600" };

const BASE = USERS.replace(/\/$/, "");
const errorText = (e) => e.response?.data?.message || e.message;
const date = (v) => (v ? new Date(v).toLocaleDateString("en-IN") : "-");
const phone = (u) => `${u.mobileCountryCode || ""} ${u.mobileNumber || ""}`.trim() || "-";

const Badge = ({ value }) => (
  <span className={`rounded-full px-3 py-1 text-xs font-medium ${TONES[value] || "bg-gray-100 text-gray-600"}`}>{value}</span>
);
const Photo = ({ user, size = "h-9 w-9" }) =>
  user.avatarUrl ? (
    <img src={user.avatarUrl} alt="" className={`${size} rounded-full object-cover`} />
  ) : (
    <div className={`${size} flex items-center justify-center rounded-full bg-indigo-50 font-medium text-indigo-600`}>
      {user.fullName?.[0]?.toUpperCase() || "U"}
    </div>
  );

export default function UserVerification() {
  const [tab, setTab] = useState("");
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const latest = useRef(0); // ignores out-of-date responses

  // search after typing stops
  useEffect(() => {
    const timer = setTimeout(() => { setSearch(text.trim()); setPage(1); }, 400);
    return () => clearTimeout(timer);
  }, [text]);

  const loadUsers = useCallback(async () => {
    const request = ++latest.current;
    setLoading(true);
    setError("");
    try {
      let users = [];
      let count = 0;
      if (/^\d{1,5}$/.test(search)) {
        // a short number is treated as a User ID
        try {
          const { data } = await axios.get(`${BASE}/${search}`);
          if (!tab || data.data.verificationStatus === tab) users = [data.data];
          count = users.length;
        } catch (e) {
          if (e.response?.status !== 404) throw e;
        }
      } else {
        const params = { page, limit, ...(tab && { verificationStatus: tab }), ...(search && { search }) };
        const { data } = await axios.get(BASE, { params });
        users = data.data.users;
        count = data.data.pagination.total;
      }
      if (request !== latest.current) return;
      // last record of a page was moved out of this tab
      if (!users.length && page > 1) return setPage(page - 1);
      setRows(users);
      setTotal(count);
    } catch (e) {
      if (request === latest.current) { setRows([]); setTotal(0); setError(errorText(e)); }
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }, [tab, search, page, limit]);

  const loadCounts = useCallback(async () => {
    try {
      const results = await Promise.all(
        TABS.map(([verificationStatus]) =>
          axios.get(BASE, { params: { limit: 1, ...(verificationStatus && { verificationStatus }) } })
        )
      );
      setCounts(results.map((r) => r.data.data.pagination.total));
    } catch (e) {
      setCounts([]);
    }
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);
  useEffect(() => { loadCounts(); }, [loadCounts]);

  const openDetails = async (user) => {
    setSelected(user);
    try {
      const { data } = await axios.get(`${BASE}/${user.id}`);
      setSelected((current) => (current?.id === user.id ? data.data : current));
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  const changeVerification = async (user) => {
    const revoke = user.verificationStatus === "verified";
    if (busyId || !window.confirm(`${revoke ? "Revoke verification of" : "Verify"} ${user.fullName}?`)) return;
    setBusyId(user.id);
    try {
      await axios.patch(`${BASE}/${user.id}/verification`, {
        verificationStatus: revoke ? "unverified" : "verified",
      });
      toast.success(revoke ? "Verification revoked" : "User verified");
      setSelected(null);
      await Promise.all([loadUsers(), loadCounts()]);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusyId(null);
    }
  };

  const actionButton = (user) => (
    <button
      type="button"
      disabled={Boolean(busyId)}
      onClick={(e) => { e.stopPropagation(); changeVerification(user); }}
      className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold text-white disabled:opacity-50 ${user.verificationStatus === "verified" ? "bg-rose-600" : "bg-indigo-600"}`}
    >
      {busyId === user.id ? "Please wait..." : user.verificationStatus === "verified" ? "Revoke Verification" : "Verify User"}
    </button>
  );

  const pages = Math.max(1, Math.ceil(total / limit));
  const headers = ["User", "User ID / Code", "Phone", "Gender", "Registered", "Account", "Verification", "Verified On", "Verified By", "Actions"];

  return (
    <div className="space-y-5 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">User Verification</h1>
        <p className="text-sm text-gray-400">Review users and manage their verification status.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CARDS.map((label, i) => (
          <Card key={label} className="!rounded-2xl !p-4">
            <p className="text-xs uppercase text-gray-400">{label}</p>
            <p className="mt-2 text-2xl font-bold text-gray-800">{counts[i]?.toLocaleString("en-IN") ?? "-"}</p>
          </Card>
        ))}
      </div>

      <Card className="!rounded-2xl !p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {TABS.map(([value, label]) => (
              <button key={label} type="button" onClick={() => { setTab(value); setPage(1); }}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${tab === value ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600"}`}>
                {label}
              </button>
            ))}
          </div>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Name, ID, phone or email"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm md:w-72" />
        </div>

        {error && (
          <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error} <button type="button" className="font-semibold underline" onClick={loadUsers}>Retry</button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-700">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase text-gray-400">
                {headers.map((h) => <th key={h} className="whitespace-nowrap px-3 py-3">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {loading || !rows.length ? (
                <tr><td colSpan={headers.length} className="py-10 text-center text-gray-400">{loading ? "Loading users..." : "No users found"}</td></tr>
              ) : (
                rows.map((u) => (
                  <tr key={u.id} onClick={() => openDetails(u)} className="cursor-pointer border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-3 py-3"><div className="flex items-center gap-2"><Photo user={u} />{u.fullName}</div></td>
                    <td className="whitespace-nowrap px-3">{u.id}<div className="text-xs text-gray-400">{u.displayCode}</div></td>
                    <td className="whitespace-nowrap px-3">{phone(u)}</td>
                    <td className="px-3">{u.gender || "-"}</td>
                    <td className="px-3">{date(u.registeredAt)}</td>
                    <td className="px-3">{u.status}</td>
                    <td className="px-3"><Badge value={u.verificationStatus} /></td>
                    <td className="px-3">{date(u.verifiedAt)}</td>
                    <td className="px-3">{u.verifiedByName || "-"}</td>
                    <td className="px-3">{actionButton(u)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">
          <span>Total records: {total}</span>
          <div className="flex items-center gap-2">
            <select value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }} className="rounded-lg border border-gray-200 px-2 py-1">
              {[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n} / page</option>)}
            </select>
            <button type="button" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)} className="rounded-lg border px-3 py-1 disabled:opacity-40">Previous</button>
            <span>Page {page} of {pages}</span>
            <button type="button" disabled={page >= pages || loading} onClick={() => setPage(page + 1)} className="rounded-lg border px-3 py-1 disabled:opacity-40">Next</button>
          </div>
        </div>
      </Card>

      {selected && (
        <div className="fixed inset-0 z-[9999] flex justify-end bg-black/40" onClick={() => setSelected(null)}>
          <aside className="flex h-full w-full max-w-md flex-col gap-5 overflow-y-auto bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">User Details</h2>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close">✕</button>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Photo user={selected} size="h-24 w-24 text-2xl" />
              <Badge value={selected.verificationStatus} />
            </div>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              {[
                ["Full name", selected.fullName], ["User ID", selected.id],
                ["Display code", selected.displayCode], ["Phone", phone(selected)],
                ["Email", selected.email], ["Gender", selected.gender],
                ["Registered", date(selected.registeredAt)], ["Account status", selected.status],
                ["Verification", selected.verificationStatus], ["Verified on", date(selected.verifiedAt)],
                ["Verified by", selected.verifiedByName],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-gray-400">{label}</dt>
                  <dd className="break-words font-semibold text-gray-700">{value || "-"}</dd>
                </div>
              ))}
            </dl>
            {actionButton(selected)}
          </aside>
        </div>
      )}
    </div>
  );
}