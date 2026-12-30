import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";

const API = `${process.env.REACT_APP_API}/api/finance`;
const input = "rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600";
const errorText = (e) => e.response?.data?.message || e.message;
const LEDGERS = [["user", "User wallet"], ["rj_money", "RJ money"], ["rj_rings", "RJ rings"]];
const rupees = (v) => (v == null ? "-" : `₹${Number(v).toLocaleString("en-IN")}`);

const text = (key, label) => ({ key, label, render: (r) => r[key] ?? "-" });
const columnsFor = (ledger) => [
  text("publicId", "Transaction ID"), text("ownerName", "Name"), text("ownerCode", "Code"), text("type", "Type"),
  ...(ledger === "rj_rings"
    ? [text("rings", "Rings"), text("ringsBalanceAfter", "Rings after")]
    : [{ key: "amount", label: "Amount", render: (r) => rupees(r.amount) }, { key: "balanceAfter", label: "Balance after", render: (r) => rupees(r.balanceAfter) }]),
  ...(ledger === "user" ? [text("coins", "Coins"), text("status", "Status"), text("referenceId", "Reference")] : [text("callSessionId", "Call")]),
  text("description", "Description"),
  { key: "createdAt", label: "Date", render: (r) => new Date(r.createdAt).toLocaleString("en-IN") },
];

export default function WalletTransactions() {
  const [filters, setFilters] = useState({ ledger: "user", ownerId: "", reference: "", dateFrom: "", dateTo: "" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [list, setList] = useState({ items: [], total: 0 });
  const [selected, setSelected] = useState(null);
  const [report, setReport] = useState(null);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(async () => {
      const params = Object.fromEntries(Object.entries({ ...filters, page, limit: pageSize }).filter(([, v]) => v !== ""));
      if (params.dateTo) params.dateTo = `${params.dateTo}T23:59:59`;
      try {
        const { data } = await axios.get(`${API}/transactions`, { params });
        if (!ignore) setList({ items: data.data.items, total: data.data.pagination.total });
      } catch (e) {
        if (!ignore) { setList({ items: [], total: 0 }); toast.error(errorText(e)); }
      }
    }, 300);
    return () => { ignore = true; clearTimeout(timer); };
  }, [filters, page, pageSize]);

  const change = (e) => { setFilters({ ...filters, [e.target.name]: e.target.value }); setPage(1); };
  const reconcile = async () => {
    try {
      setReport((await axios.get(`${API}/reconciliation`)).data.data);
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">Transactions</h1>
        <button type="button" className={input} onClick={reconcile}>Check balances</button>
      </div>

      <div className="flex flex-wrap gap-2">
        <select className={input} name="ledger" value={filters.ledger} onChange={change}>
          {LEDGERS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <input className={input} name="ownerId" type="number" min="1" placeholder={filters.ledger === "user" ? "User ID" : "RJ ID"} value={filters.ownerId} onChange={change} />
        <input className={input} name="reference" placeholder="Transaction or reference ID" value={filters.reference} onChange={change} />
        <input className={input} name="dateFrom" type="date" aria-label="From date" value={filters.dateFrom} onChange={change} />
        <input className={input} name="dateTo" type="date" aria-label="To date" value={filters.dateTo} onChange={change} />
      </div>

      {report && (
        <div className="rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-700">
          <p className="font-semibold">
            Checked {report.checked.users} user and {report.checked.rjs} RJ wallets: {report.issues.length} mismatch(es)
          </p>
          <ul className="mt-2 max-h-48 overflow-y-auto">
            {report.issues.map((i, n) => (
              <li key={n}>{i.ledger}, ID {i.ownerId}: current {i.current}, ledger says {i.ledgerSays}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="overflow-x-auto">
        <DataTable columns={columnsFor(filters.ledger)} data={list.items} rowKey="publicId" onRowClick={setSelected} emptyMessage="No transactions found" />
      </div>
      <TablePagination page={page} pageSize={pageSize} totalItems={list.total} onPageChange={setPage}
        onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} />

      {selected && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4" onClick={() => setSelected(null)}>
          <dl className="max-h-[90vh] w-full max-w-md space-y-2 overflow-y-auto rounded-2xl bg-white p-6 text-sm" onClick={(e) => e.stopPropagation()}>
            {Object.entries(selected).filter(([, v]) => v !== null).map(([key, value]) => (
              <div key={key} className="flex justify-between gap-4">
                <dt className="text-gray-400">{key}</dt>
                <dd className="break-all text-right font-semibold text-gray-700">{String(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}