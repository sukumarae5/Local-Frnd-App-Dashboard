import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import DataTable from "../../components/table/DataTable";
import TablePagination from "../../components/table/TablePagination";
import { getCalls, getFriendCalls, getCallDetail } from "../../api/CallsApi";
import CallDetailModal from "./callDetailModal";
import { columns, errorText, toRow } from "./callUtils";

const input = "rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600";
const EMPTY = { callType: "", callMode: "", status: "", userId: "", rjId: "", dateFrom: "", dateTo: "" };
const STATUSES = ["ringing", "ongoing", "completed", "missed", "rejected", "cancelled", "dropped"];

// Shared by Call History, Missed Calls and Rejected Calls
export default function CallsBoard({ title, fixedStatus }) {
  const [source, setSource] = useState("regular");
  const [filters, setFilters] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [list, setList] = useState({ rows: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const friend = source === "friend";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // friend calls support only status and user ID filters
      const wanted = { ...filters, status: fixedStatus || filters.status };
      if (wanted.dateTo) wanted.dateTo = `${wanted.dateTo}T23:59:59`;
      const keys = friend ? ["status", "userId"] : Object.keys(wanted);
      const params = Object.fromEntries(keys.filter((k) => wanted[k]).map((k) => [k, wanted[k]]));
      const data = await (friend ? getFriendCalls : getCalls)({ page, limit: pageSize, ...params });
      setList({ rows: (data.calls || data.items || []).map(toRow), total: data.pagination?.total ?? 0 });
    } catch (e) {
      setList({ rows: [], total: 0 });
      toast.error(errorText(e));
    } finally {
      setLoading(false);
    }
  }, [filters, fixedStatus, friend, page, pageSize]);

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  const change = (e) => { setFilters({ ...filters, [e.target.name]: e.target.value }); setPage(1); };
  const select = (name, label, options) => (
    <select className={input} name={name} value={filters[name]} onChange={change}>
      <option value="">{label}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  const openCall = async (row) => {
    try {
      setSelected(toRow(await getCallDetail(row.sessionPublicId, friend)));
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  // CSV of the rows on this page
  const exportCsv = () => {
    const cell = (v) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const keys = columns.map((c) => c.key);
    const csv = [columns.map((c) => c.label), ...list.rows.map((r) => keys.map((k) => r[k]))].map((r) => r.map(cell).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = `${title}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
        <div className="flex gap-2">
          <button type="button" className={input} onClick={load}>Refresh</button>
          <button type="button" className={input} onClick={exportCsv} disabled={!list.rows.length}>Export page</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <select className={input} value={source} onChange={(e) => { setSource(e.target.value); setFilters(EMPTY); setPage(1); }}>
          <option value="regular">Random / Direct / Local</option>
          <option value="friend">Friend calls</option>
        </select>
        {!fixedStatus && select("status", "All statuses", friend ? ["ringing", "accepted", "rejected", "cancelled", "completed", "missed"] : STATUSES)}
        <input className={input} name="userId" type="number" min="1" placeholder="User ID" value={filters.userId} onChange={change} />
        {!friend && (
          <>
            {select("callType", "All types", ["audio", "video"])}
            {select("callMode", "All modes", ["random", "direct", "local"])}
            <input className={input} name="rjId" type="number" min="1" placeholder="RJ ID" value={filters.rjId} onChange={change} />
            <input className={input} name="dateFrom" type="date" aria-label="From date" value={filters.dateFrom} onChange={change} />
            <input className={input} name="dateTo" type="date" aria-label="To date" value={filters.dateTo} onChange={change} />
          </>
        )}
      </div>

      <div className="overflow-x-auto">
        <DataTable columns={columns} data={list.rows} rowKey="sessionPublicId" loading={loading} onRowClick={openCall} emptyMessage="No calls found" />
      </div>
      <TablePagination page={page} pageSize={pageSize} totalItems={list.total} onPageChange={setPage}
        onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} />

      {selected && <CallDetailModal call={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}