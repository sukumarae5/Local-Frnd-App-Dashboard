import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const API = `${process.env.REACT_APP_API}/api/rj`;
const getList = async (params) => (await axios.get(API, { params })).data.data;

const getAll = async (params) => {
  const all = [];
  for (let page = 1; ; page += 1) {
    const data = await getList({ ...params, page, limit: 100 });
    all.push(...data.rjs);
    if (page >= data.pagination.totalPages) return all;
  }
};

// The API can filter online RJs only, so offline ones are filtered here
export default function useRjPresence({ online, search, page, pageSize }) {
  const [result, setResult] = useState({ rjs: [], total: 0, counts: {} });

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      try {
        const query = search.trim() ? { search: search.trim() } : {};
        const [all, live] = await Promise.all([getList({ limit: 1 }), getList({ limit: 1, onlineOnly: true })]);
        const counts = {
          total: all.pagination.total,
          online: live.pagination.total,
          offline: all.pagination.total - live.pagination.total,
        };
        let rjs;
        let total;
        if (online) {
          const data = await getList({ ...query, onlineOnly: true, page, limit: pageSize });
          rjs = data.rjs;
          total = data.pagination.total;
        } else {
          const offline = (await getAll(query)).filter((r) => !r.isOnline);
          total = offline.length;
          rjs = offline.slice((page - 1) * pageSize, page * pageSize);
        }
        if (!ignore) setResult({ rjs, total, counts });
      } catch (e) {
        if (!ignore) toast.error(e.response?.data?.message || e.message, { id: "rj" });
      }
    };
    const timer = setTimeout(load, 300);
    const refresh = setInterval(load, 30000);
    return () => { ignore = true; clearTimeout(timer); clearInterval(refresh); };
  }, [online, search, page, pageSize]);

  return result;
}