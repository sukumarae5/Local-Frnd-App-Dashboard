import { useEffect, useState } from "react";
import axios from "axios";

const base = `${process.env.REACT_APP_API}/api/payments`;

export const money = (v) => (v === undefined ? "—" : `₹${Number(v).toLocaleString("en-IN")}`);
export const count = (v) => (v === undefined ? "—" : Number(v).toLocaleString("en-IN"));
export const title = (v) => (v ? v.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "—");
export const day = (v) => (v ? new Date(v).toLocaleDateString("en-IN") : "—");
export const time = (v) => (v ? new Date(v).toLocaleTimeString("en-IN") : "—");

export default function usePayments({ status, page = 1, limit = 10, search }) {
  const [payments, setPayments] = useState([]);
  const [total, setTotal] = useState(0);
  const [dashboard, setDashboard] = useState({ stats: {}, revenueByType: [] });
  const term = (search || "").trim();

  useEffect(() => {
    axios.get(`${base}/dashboard`).then((res) => setDashboard(res.data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    let live = true;
    const timer = setTimeout(() => {
      axios
        .get(base, { params: { status, page, limit, search: term || undefined } })
        .then((res) => {
          if (!live) return;
          setPayments(res.data.data.payments);
          setTotal(res.data.data.pagination.total);
        })
        .catch((err) => live && alert(err.response?.data?.message || err.message));
    }, 300);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [status, page, limit, term]);

  return { payments, total, stats: dashboard.stats, revenueByType: dashboard.revenueByType };
}
