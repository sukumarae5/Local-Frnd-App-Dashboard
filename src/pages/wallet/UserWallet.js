import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Wallet, Coins, IndianRupee, CalendarDays, RotateCcw, Clock, RefreshCw } from "lucide-react";
import Card from "../../components/ui/Card";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import { getWallets, getWallet, getTransactions, moveMoney, setFrozen } from "../../api/WalletApi";

const money = (v) => `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const number = (v) => Number(v || 0).toLocaleString("en-IN");
const when = (v) => (v ? new Date(v).toLocaleString("en-IN") : "-");
const errorText = (e) => e.response?.data?.message || e.message;
const input = "w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm";
const button = "rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-50";

const STATS = [
  ["totalWalletBalance", "Total Wallet Balance", money, Wallet],
  ["totalCoinsIssued", "Total Coins", number, Coins],
  ["totalRechargeAmount", "Total Recharge Amount", money, IndianRupee],
  ["todaysRecharge", "Today's Recharge", money, CalendarDays],
  ["totalRefunds", "Total Refunds", money, RotateCcw],
  ["pendingRefunds", "Pending Refunds", money, Clock],
];
const METHODS = ["upi", "credit_card", "wallet", "bank_transfer", "other"];

const Popup = ({ title, onClose, wide, children }) => (
  <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
    <div className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white p-5 ${wide ? "max-w-4xl" : "max-w-md"}`}>
      <div className="mb-4 flex justify-between">
        <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close">✕</button>
      </div>
      {children}
    </div>
  </div>
);

function MoneyForm({ wallet, type, onClose, onDone }) {
  const [form, setForm] = useState({ amount: "", coins: "", paymentMethod: "other", description: "", referenceId: "" });
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const amount = Number(form.amount);
    const coins = Number(form.coins || 0);
    if (!(amount > 0) || !Number.isInteger(coins) || coins < 0 || !form.description.trim()) {
      return toast.error("Enter a positive amount, whole coins and a description");
    }
    if (!window.confirm(`${type === "credit" ? "Credit" : "Debit"} ${money(amount)} and ${coins} coins for ${wallet.fullName}?`)) return;
    setBusy(true);
    try {
      await moveMoney(wallet.id, type, {
        amount, coins, description: form.description.trim(),
        ...(type === "credit" && { paymentMethod: form.paymentMethod }),
        ...(form.referenceId.trim() && { referenceId: form.referenceId.trim() }),
      });
      toast.success(`Wallet ${type}ed`);
      onDone();
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Popup title={`${type === "credit" ? "Credit" : "Debit"} Wallet`} onClose={busy ? undefined : onClose}>
      <form onSubmit={submit} className="space-y-3">
        <p className="text-sm text-gray-500">{wallet.fullName} · {wallet.displayCode}</p>
        <input className={input} name="amount" type="number" step="0.01" min="0.01" required placeholder="Amount (₹)" value={form.amount} onChange={change} />
        <input className={input} name="coins" type="number" step="1" min="0" placeholder="Coins" value={form.coins} onChange={change} />
        {type === "credit" && (
          <select className={input} name="paymentMethod" value={form.paymentMethod} onChange={change}>
            {METHODS.map((m) => <option key={m} value={m}>{m.replace("_", " ")}</option>)}
          </select>
        )}
        <input className={input} name="description" maxLength={300} required placeholder="Description" value={form.description} onChange={change} />
        <input className={input} name="referenceId" maxLength={100} placeholder="Reference ID (optional)" value={form.referenceId} onChange={change} />
        <button disabled={busy} className="w-full rounded-xl bg-indigo-600 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {busy ? "Please wait..." : "Submit"}
        </button>
      </form>
    </Popup>
  );
}

function Details({ wallet, onClose }) {
  const [info, setInfo] = useState(null);
  const [page, setPage] = useState(1);
  const [txns, setTxns] = useState({ transactions: [], pagination: { total: 0 } });

  useEffect(() => { getWallet(wallet.id).then(setInfo).catch((e) => toast.error(errorText(e))); }, [wallet.id]);
  useEffect(() => { getTransactions(wallet.id, { page, limit: 10 }).then(setTxns).catch((e) => toast.error(errorText(e))); }, [wallet.id, page]);

  const columns = [
    ["publicId", "Transaction ID"], ["type", "Type"], ["amount", "Amount", money], ["coins", "Coins", number],
    ["status", "Status"], ["description", "Description"], ["referenceId", "Reference ID"], ["createdAt", "Date", when],
  ].map(([key, label, format]) => ({ key, label, render: (row) => (format ? format(row[key]) : row[key] || "-") }));

  return (
    <Popup title={`${wallet.fullName} · ${wallet.displayCode}`} onClose={onClose} wide>
      <p className="mb-3 text-sm text-gray-600">
        Balance <b>{money(info?.balance ?? wallet.balance)}</b> · Coins <b>{number(info?.coins ?? wallet.coins)}</b> · Wallet <b>{wallet.status}</b>
      </p>
      <div className="overflow-x-auto">
        <DataTable columns={columns} data={txns.transactions} rowKey="id" emptyMessage="No transactions" />
      </div>
      <TablePagination page={page} pageSize={10} totalItems={txns.pagination.total} onPageChange={setPage} onPageSizeChange={() => {}} />
    </Popup>
  );
}

const UserWallet = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [list, setList] = useState({ wallets: [], stats: {}, pagination: { total: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [action, setAction] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setList(await getWallets({ page, limit: pageSize, ...(search.trim() && { search: search.trim() }) }));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search]);

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  const toggleFreeze = async (row) => {
    if (!window.confirm(`${row.isFrozen ? "Unfreeze" : "Freeze"} the wallet of ${row.fullName}?`)) return;
    setBusyId(row.id);
    try {
      await setFrozen(row.id, !row.isFrozen);
      toast.success(row.isFrozen ? "Wallet unfrozen" : "Wallet frozen");
      await load();
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusyId(null);
    }
  };

  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
  const columns = [
    { key: "fullName", label: "User" },
    { key: "displayCode", label: "Display Code" },
    { key: "mobileNumber", label: "Mobile" },
    { key: "balance", label: "Balance", render: (r) => money(r.balance) },
    { key: "coins", label: "Coins", render: (r) => number(r.coins) },
    { key: "status", label: "Wallet", render: (r) => (
      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${r.isFrozen ? "bg-rose-100 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}>{r.status}</span>
    ) },
    { key: "lastTransactionAt", label: "Last Transaction", render: (r) => when(r.lastTransactionAt) },
    { key: "actions", label: "Actions", render: (r) => (
      <div className="flex gap-2 whitespace-nowrap">
        <button data-manage type="button" className={button} onClick={stop(() => setAction({ wallet: r, type: "credit" }))}>Credit</button>
        <button data-manage type="button" className={button} onClick={stop(() => setAction({ wallet: r, type: "debit" }))}>Debit</button>
        <button data-manage type="button" className={button} disabled={busyId === r.id} onClick={stop(() => toggleFreeze(r))}>{r.isFrozen ? "Unfreeze" : "Freeze"}</button>
      </div>
    ) },
  ];

  return (
    <div className="min-h-screen space-y-5 bg-[#f6f5fb] p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">User Wallet Management</h1>
          <p className="text-sm text-gray-400">Monitor user wallet balances, transactions, recharge activity and wallet operations.</p>
        </div>
        <button type="button" className={`${button} flex items-center gap-2 bg-white`} onClick={load}>
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {STATS.map(([key, label, format, Icon]) => (
          <Card key={key} className="!rounded-2xl !p-4">
            <Icon className="h-5 w-5 text-indigo-600" />
            <p className="mt-2 text-sm text-gray-400">{label}</p>
            <p className="text-lg font-bold text-gray-800">{list.stats[key] === undefined ? "-" : format(list.stats[key])}</p>
          </Card>
        ))}
      </div>

      <input className={input} placeholder="Search by name, display code or mobile" value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      {error && <p className="text-sm text-rose-600">{error}</p>}

      <div className="overflow-x-auto">
        <DataTable columns={columns} data={loading ? [] : list.wallets} rowKey="id" onRowClick={setSelected}
          emptyMessage={loading ? "Loading..." : "No wallets found"} />
      </div>
      <TablePagination page={page} pageSize={pageSize} totalItems={list.pagination.total} onPageChange={setPage}
        onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} />

      {selected && <Details wallet={selected} onClose={() => setSelected(null)} />}
      {action && <MoneyForm {...action} onClose={() => setAction(null)} onDone={() => { setAction(null); load(); }} />}
    </div>
  );
};

export default UserWallet;