import { useEffect, useState } from "react";
import axios from "axios";
import { USERS } from "../../api/UsersApi";

const DAYS = 6; // bars per card

const CARDS = [
  { key: "total", label: "Total Users", tone: "text-emerald-600", barColor: "#818cf8" },
  { key: "active", label: "Active Users", tone: "text-emerald-600", barColor: "#a78bfa" },
  { key: "online", label: "Online Now", tone: "text-emerald-600", barColor: "#34d399" },
  { key: "today", label: "New Today", tone: "text-emerald-600", barColor: "#38bdf8" },
  { key: "verified", label: "Verified", tone: "text-indigo-600", barColor: "#4f46e5" },
  { key: "blocked", label: "Blocked", tone: "text-rose-600", barColor: "#f43f5e" },
];

const fetchUsers = async (params) =>
  (await axios.get(USERS, { params })).data.data;

const count = async (filter) =>
  (await fetchUsers({ ...filter, limit: 1 })).pagination.total;

// Midnight, `days` days before today
const daysAgo = (days) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - days);
  return d;
};

// Reads newest-first pages until the dates are older than `since`
const fetchSince = async (field, since) => {
  const list = [];
  for (let page = 1; ; page += 1) {
    const { users, pagination } = await fetchUsers({
      sortBy: field, sortOrder: "desc", page, limit: 100,
    });
    const recent = users.filter((u) => u[field] && new Date(u[field]) >= since);
    list.push(...recent);
    // users never active may sort first, so stop only when a page has none recent
    if (!recent.length || page >= pagination.totalPages) return list;
  }
};

// How many dates fall on each of the last DAYS days (oldest first)
const perDay = (list, field) =>
  Array.from({ length: DAYS }, (_, i) => {
    const day = daysAgo(DAYS - 1 - i).toDateString();
    return list.filter((u) => new Date(u[field]).toDateString() === day).length;
  });

const growth = (added, previous) => {
  if (!previous) return added ? "New" : "0%";
  const percent = Math.round((added / previous) * 100);
  return `${percent > 0 ? "+" : ""}${percent}%`;
};

// Reloads whenever `refreshKey` changes (add, delete, status change, refresh)
export default function useUserStats(refreshKey) {
  const [stats, setStats] = useState({});

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      const [total, active, online, verified, blocked, joined, seen] =
        await Promise.all([
          count({}),
          count({ status: "active" }),
          count({ onlineOnly: true }),
          count({ verificationStatus: "verified" }),
          count({ status: "blocked" }),
          fetchSince("registeredAt", daysAgo(6)), // last 7 days
          fetchSince("lastActiveAt", daysAgo(DAYS - 1)),
        ]);

      // value, growth in the last 7 days, and daily bars
      const card = (value, list) => ({
        value,
        delta: growth(list.length, value - list.length),
        bars: perDay(list, "registeredAt"),
      });

      const newBars = perDay(joined, "registeredAt");
      const today = newBars[DAYS - 1];
      const yesterday = newBars[DAYS - 2];

      if (!ignore) {
        setStats({
          total: card(total, joined),
          active: card(active, joined.filter((u) => u.status === "active")),
          online: { value: online, delta: "", bars: perDay(seen, "lastActiveAt") },
          today: { value: today, delta: growth(today - yesterday, yesterday), bars: newBars },
          verified: {
            ...card(verified, joined.filter((u) => u.verificationStatus === "verified")),
            delta: `${total ? Math.round((verified / total) * 100) : 0}%`,
          },
          blocked: card(blocked, joined.filter((u) => u.status === "blocked")),
        });
      }
    };

    load().catch((error) => {
      console.error("USER STATS ERROR:", error);
      if (!ignore) setStats({});
    });

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  return CARDS.map(({ key, ...card }) => ({
    ...card,
    value: stats[key]?.value.toLocaleString("en-IN") ?? "-",
    delta: stats[key]?.delta ?? "",
    bars: stats[key]?.bars ?? Array(DAYS).fill(0),
  }));
}