import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Wallet, Coins, Repeat, IndianRupee, Clock, CheckCircle2 } from "lucide-react";
import Card from "../../components/ui/Card";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import { getEarnings, getRjTransactions, getRingsSummary, payout, addBonus } from "../../api/RjEarningsApi";

const money = (v) => (v == null ? "-" : `₹${Number(v).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`);
const rings = (v) => (v == null ? "-" : Number(v).toLocaleString("en-IN"));
const errorText = (e) => e.response?.data?.message || e.message;
const button = "rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold disabled:opacity-50";

function Ledger({ rj, onClose }) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ transactions: [], pagination: { total: 0 } });

  useEffect(() => {
    getRjTransactions(rj.id, { page, limit: 10 }).then(setData).catch((e) => toast.error(errorText(e)));
  }, [rj.id, page]);

  const columns = [
    { key: "publicId", label: "Transaction ID" },
    { key: "type", label: "Type" },
    { key: "amount", label: "Amount", render: (t) => money(t.amount) },
    { key: "balanceAfter", label: "Balance After", render: (t) => money(t.balanceAfter) },
    { key: "description", label: "Description", render: (t) => t.description || "-" },
    { key: "createdAt", label: "Date", render: (t) => new Date(t.createdAt).toLocaleString("en-IN") },
  ];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-5">
        <div className="mb-3 flex justify-between">
          <h2 className="text-lg font-semibold text-gray-800">{rj.fullName} · {rj.displayCode}</h2>
          <button type="button" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-4">
          {[["Withdrawable money", money(rj.walletBalance)], ["Rings in wallet", rings(rj.rings?.inWallet)],
            ["Rings earned", rings(rj.rings?.earned)], ["Rings converted", rings(rj.rings?.converted)]].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-indigo-50/60 p-3">
              <p className="text-xs text-gray-400">{label}</p>
              <p className="font-bold text-gray-800">{value}</p>
            </div>
          ))}
        </div>
        <h3 className="mb-2 text-sm font-semibold text-gray-700">Money transactions</h3>
        <div className="overflow-x-auto">
          <DataTable columns={columns} data={data.transactions} rowKey="id" emptyMessage="No transactions" />
        </div>
        <TablePagination page={page} pageSize={10} totalItems={data.pagination.total} onPageChange={setPage} onPageSizeChange={() => {}} />
      </div>
    </div>
  );
}

export default function RJWallet() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [list, setList] = useState({ earnings: [], stats: {}, pagination: { total: 0 } });
  const [ringMap, setRingMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [earnings, summary] = await Promise.all([
        getEarnings({ page, limit: pageSize, ...(search.trim() && { search: search.trim() }) }),
        getRingsSummary(),
      ]);
      setList(earnings);
      setRingMap(summary);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search]);

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  // payout and bonus: ask, confirm, then let the backend do the calculation
  const move = async (rj, label, request) => {
    const input = window.prompt(`${label} amount (₹) for ${rj.fullName}:`);
    if (input === null) return;
    const amount = Number(input);
    if (!(amount > 0)) return toast.error("Enter an amount above zero");
    if (!window.confirm(`${label} ₹${amount} for ${rj.fullName}?`)) return;
    setBusy(true);
    try {
      await request(rj.id, amount);
      toast.success(`${label} recorded`);
      await load();
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const rows = list.earnings.map((r) => ({ ...r, rings: ringMap[r.id] }));
  const allRings = Object.values(ringMap);
  const sum = (key) => allRings.reduce((total, r) => total + r[key], 0);
  const cards = [
    ["RJ Money Balance", money(sum("walletAmount")), Wallet],
    ["Rings In Wallets", rings(sum("inWallet")), Coins],
    ["Rings Converted", rings(sum("converted")), Repeat],
    ["Total RJ Earnings", money(list.stats.totalRJEarnings), IndianRupee],
    ["Pending Payouts", money(list.stats.pendingPayouts), Clock],
    ["Completed Payouts", money(list.stats.completedPayouts), CheckCircle2],
  ];

  const columns = [
    { key: "fullName", label: "RJ" },
    { key: "displayCode", label: "Display Code" },
    { key: "walletBalance", label: "Withdrawable (₹)", render: (r) => money(r.walletBalance) },
    { key: "inWallet", label: "Rings In Wallet", render: (r) => rings(r.rings?.inWallet) },
    { key: "earned", label: "Rings Earned", render: (r) => rings(r.rings?.earned) },
    { key: "converted", label: "Rings Converted", render: (r) => rings(r.rings?.converted) },
    { key: "lifetime", label: "Lifetime Earnings", render: (r) => money(r.lifetime) },
    { key: "actions", label: "Actions", render: (r) => (
      <div className="flex gap-2 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
        <button data-manage type="button" className={button} disabled={busy} onClick={() => move(r, "Payout", payout)}>Payout</button>
        <button data-manage type="button" className={button} disabled={busy} onClick={() => move(r, "Bonus", addBonus)}>Bonus</button>
      </div>
    ) },
  ];

  return (
    <div className="min-h-screen space-y-5 bg-[#f6f5fb] p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">RJ Wallet Management</h1>
          <p className="text-sm text-gray-400">Rings and withdrawable money are separate balances.</p>
        </div>
        <button type="button" className={button} onClick={load}>Refresh</button>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map(([label, value, Icon]) => (
          <Card key={label} className="!rounded-2xl !p-4">
            <Icon className="h-5 w-5 text-indigo-600" />
            <p className="mt-2 text-sm text-gray-400">{label}</p>
            <p className="text-lg font-bold text-gray-800">{loading ? "-" : value}</p>
          </Card>
        ))}
      </div>
      <input className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm" placeholder="Search RJ" value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      <div className="overflow-x-auto">
        <DataTable columns={columns} data={loading ? [] : rows} rowKey="id" onRowClick={setSelected}
          emptyMessage={loading ? "Loading..." : "No RJs found"} />
      </div>
      <TablePagination page={page} pageSize={pageSize} totalItems={list.pagination.total} onPageChange={setPage}
        onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} />
      {selected && <Ledger rj={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}