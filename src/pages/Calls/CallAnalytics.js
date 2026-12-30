import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import Card from "../../components/ui/Card";
import { getCalls, getCallSummary } from "../../api/CallsApi";
import { duration, errorText } from "./callUtils";

// all regular calls since the date, 100 per request
const getAll = async (dateFrom) => {
  const all = [];
  for (let page = 1; ; page += 1) {
    const data = await getCalls({ dateFrom, page, limit: 100 });
    all.push(...data.calls);
    if (page >= data.pagination.totalPages) return all;
  }
};

const CallAnalytics = () => {
  const [calls, setCalls] = useState(null);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    const from = new Date(Date.now() - 6 * 86400000);
    from.setHours(0, 0, 0, 0);
    const fail = (e) => toast.error(errorText(e));
    getAll(from.toISOString()).then(setCalls).catch(fail);
    getCallSummary().then(setSummary).catch(fail);
  }, []);

  const list = calls || [];
  const count = (key, value) => list.filter((c) => c[key] === value).length;
  const total = (key) => list.reduce((sum, c) => sum + Number(c[key] || 0), 0);
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(Date.now() - (6 - i) * 86400000).toDateString();
    const own = list.filter((c) => new Date(c.startedAt).toDateString() === day);
    const sum = (key) => own.reduce((s, c) => s + Number(c[key] || 0), 0);
    return { day: day.slice(0, 10), calls: own.length, minutes: Math.round(sum("durationSecs") / 60), coins: sum("coinsSpent"), rings: sum("earningsAmount") };
  });
  const value = (v) => (calls ? v : "-");

  const cards = [
    ["Live now", summary?.live.total ?? "-"], ["Calls today (all)", summary?.today.total ?? "-"],
    ["Total calls", value(list.length)], ["Completed", value(count("status", "completed"))],
    ["Missed", value(count("status", "missed"))], ["Rejected", value(count("status", "rejected"))],
    ["Cancelled", value(count("status", "cancelled"))],
    ["Success rate", value(list.length ? `${Math.round((count("status", "completed") / list.length) * 100)}%` : "0%")],
    ["Audio", value(count("callType", "audio"))], ["Video", value(count("callType", "video"))],
    ["Random", value(count("callMode", "random"))], ["Direct", value(count("callMode", "direct"))],
    ["Local", value(count("callMode", "local"))], ["Duration", value(duration(total("durationSecs")))],
    ["Coins spent", value(total("coinsSpent"))], ["RJ rings earned", value(total("earningsAmount"))],
  ];

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Call Analytics</h1>
        <p className="text-sm text-gray-400">Last 7 days of random, direct and local calls. “Live now” and “today” include friend calls.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map(([label, v]) => (
          <Card key={label} className="!rounded-2xl !p-4">
            <p className="text-xs uppercase text-gray-400">{label}</p>
            <p className="mt-1 text-xl font-bold text-gray-800">{v}</p>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {[["calls", "Calls per day"], ["minutes", "Minutes per day"], ["coins", "Coins spent per day"], ["rings", "RJ rings per day"]].map(([key, title]) => (
          <Card key={key} className="!rounded-2xl !p-4">
            <h2 className="mb-2 text-sm font-semibold text-gray-700">{title}</h2>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={days}>
                  <XAxis dataKey="day" fontSize={11} />
                  <YAxis allowDecimals={false} fontSize={11} width={40} />
                  <Tooltip />
                  <Bar dataKey={key} fill="#4f46e5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CallAnalytics;