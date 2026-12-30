import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import DataTable from "../../components/table/DataTable";
import { getLiveCalls, forceEndCall } from "../../api/CallsApi";
import { columns, errorText, toRow } from "./callUtils";

const LiveCalls = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    try {
      setRows((await getLiveCalls()).calls.map(toRow));
    } catch (e) {
      toast.error(errorText(e), { id: "live" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [load]);

  const end = async (call) => {
    if (!window.confirm(`Force end the call between ${call.callerName} and ${call.receiverName}?`)) return;
    setBusyId(call.sessionPublicId);
    try {
      await forceEndCall(call.sessionPublicId);
      toast.success("Call ended");
      await load();
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusyId(null);
    }
  };

  const liveColumns = [
    ...columns.filter((c) => !["coinsSpent", "earningsAmount", "endReason"].includes(c.key)),
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <button type="button" disabled={busyId === row.sessionPublicId} onClick={() => end(row)}
          className="whitespace-nowrap rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">
          Force End
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Live Calls ({rows.length})</h1>
        <p className="text-sm text-gray-400">Updates every 5 seconds.</p>
      </div>
      <div className="overflow-x-auto">
        <DataTable columns={liveColumns} data={rows} rowKey="sessionPublicId" loading={loading} emptyMessage="No live calls" />
      </div>
    </div>
  );
};

export default LiveCalls;