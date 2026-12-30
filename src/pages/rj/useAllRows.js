import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

// Loads every page of an admin list; the page's own search and paging then apply
export default function useAllRows(path, key, reload = 0) {
  const [result, setResult] = useState({ rows: [], stats: {}, loaded: false });

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      const rows = [];
      let stats = {};
      for (let page = 1; ; page += 1) {
        const { data } = await axios.get(`${process.env.REACT_APP_API}/api/${path}`, { params: { page, limit: 100 } });
        rows.push(...data.data[key]);
        stats = data.data.stats || {};
        const info = data.data.pagination || data.data.meta || {};
        if (!data.data[key].length || rows.length >= (info.total ?? 0)) break;
      }
      if (!ignore) setResult({ rows, stats, loaded: true });
    };
    load().catch((e) => toast.error(e.response?.data?.message || e.message));
    return () => { ignore = true; };
  }, [path, key, reload]);

  return result;
}