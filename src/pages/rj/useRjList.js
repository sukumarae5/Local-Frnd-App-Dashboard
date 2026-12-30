import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const API = `${process.env.REACT_APP_API}/api/rj`;
const getList = async (params) => (await axios.get(API, { params })).data.data;
const errorText = (e) => e.response?.data?.message || e.message;

// RJ list, counts and approve/revoke for the verification pages
export default function useRjList({ verificationStatus, search, page, pageSize }) {
  const [list, setList] = useState({ rjs: [], total: 0 });
  const [counts, setCounts] = useState({});
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(async () => {
      try {
        const data = await getList({ verificationStatus, page, limit: pageSize, ...(search.trim() && { search: search.trim() }) });
        if (!ignore) setList({ rjs: data.rjs, total: data.pagination.total });
      } catch (e) {
        if (!ignore) { setList({ rjs: [], total: 0 }); toast.error(errorText(e)); }
      }
    }, 300);
    return () => { ignore = true; clearTimeout(timer); };
  }, [verificationStatus, search, page, pageSize, reload]);

  useEffect(() => {
    Promise.all(["", "pending", "verified", "unverified"].map((s) => getList({ limit: 1, ...(s && { verificationStatus: s }) })))
      .then(([all, pending, verified, unverified]) => setCounts({
        total: all.pagination.total, pending: pending.pagination.total,
        verified: verified.pagination.total, unverified: unverified.pagination.total,
      }))
      .catch((e) => toast.error(errorText(e)));
  }, [reload]);

  const setVerification = async (rj, status, question) => {
    if (busy || !window.confirm(question)) return;
    setBusy(true);
    try {
      await axios.patch(`${API}/${rj.id}/verification`, { verificationStatus: status });
      toast.success(`${rj.name} is now ${status}`);
      setReload((n) => n + 1);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return { ...list, counts, busy, setVerification };
}