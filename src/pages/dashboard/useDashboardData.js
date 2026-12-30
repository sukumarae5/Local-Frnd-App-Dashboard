import { useEffect, useState } from "react";
import axios from "axios";

const api = `${process.env.REACT_APP_API}/api`;

export const count = (v) => (v === undefined || v === null ? "—" : Number(v).toLocaleString("en-IN"));
export const money = (v) => (v === undefined || v === null ? "—" : `₹${Number(v).toLocaleString("en-IN")}`);
export const COLORS = ["#4f46e5", "#a78bfa", "#fbbf24", "#f43f5e"];

// Each request loads on its own: a role without financial access still sees the rest.
function useGet(path) {
  const [data, setData] = useState(undefined);
  useEffect(() => {
    let live = true;
    axios
      .get(`${api}/${path}`)
      .then((res) => live && setData(res.data.data))
      .catch(() => live && setData(undefined));
    return () => {
      live = false;
    };
  }, [path]);
  return data;
}

// Daily = last 7 days, Weekly = last 30 days by week, Monthly = last 90 days by month.
const byRange = (series) => {
  const group = (rows, label) => {
    const totals = new Map();
    rows.forEach((r) => totals.set(label(r), (totals.get(label(r)) || 0) + r.revenue));
    return [...totals].map(([name, value]) => ({ label: name, value }));
  };
  const short = (d) => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const last30 = series.slice(-30);
  return {
    Daily: group(series.slice(-7), (r) => short(r.date)),
    Weekly: group(last30, (r) => short(last30[Math.floor(last30.indexOf(r) / 7) * 7].date)),
    Monthly: group(series, (r) => new Date(`${r.date}T00:00:00`).toLocaleDateString("en-IN", { month: "short" })),
  };
};

export default function useDashboardData() {
  const overview = useGet("admin/dashboard/overview");
  const trends = useGet("admin/dashboard/trends?days=90");
  const top = useGet("admin/dashboard/top-rjs?days=30&limit=10");
  const payStats = useGet("payments/dashboard");
  const payments = useGet("payments?limit=5");
  const withdrawals = useGet("withdrawals?status=pending&limit=5");

  const series = trends?.series || [];
  const byType = payStats?.revenueByType || [];
  const typeTotal = byType.reduce((sum, r) => sum + r.revenue, 0);

  return {
    overview: overview || {},
    stats: payStats?.stats || {},
    series,
    revenueByRange: byRange(series),
    sources: byType.map((r, i) => ({
      name: r.type.replaceAll("_", " "),
      value: typeTotal ? Math.round((r.revenue / typeTotal) * 100) : 0,
      color: COLORS[i % COLORS.length],
    })),
    growth: series.slice(-30).map((r, i) => ({ i, v: r.newUsers })),
    topRJs: top?.rjs || [],
    payments: payments?.payments || [],
    withdrawals: withdrawals?.withdrawals || [],
  };
}
