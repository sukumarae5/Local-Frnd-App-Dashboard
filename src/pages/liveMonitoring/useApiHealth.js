import { useEffect, useState } from "react";
import axios from "axios";

// Real endpoints of this backend, called every 30 seconds to measure them
const PROBES = [
  ["Database Health", "/health", "Core"],
  ["Users", "/users?limit=1", "User"],
  ["RJs", "/rj?limit=1", "RJ"],
  ["Live Calls", "/admin/call-monitor/live", "Calls"],
  ["Wallet", "/wallet?limit=1", "Wallet"],
  ["Payments", "/payments/dashboard", "Payments"],
  ["Activity", "/activity/stats", "Activity"],
  ["Presence", "/presence/users", "Socket"],
];

const probe = async ([name, path, service]) => {
  const start = performance.now();
  let ok = true;
  let code = 200;
  try {
    await axios.get(`${process.env.REACT_APP_API}/api${path}`, { timeout: 10000 });
  } catch (e) {
    ok = false;
    code = e.response?.status || "no response";
  }
  return { id: path, name, service, path: `/api${path.split("?")[0]}`, ok, code, ms: Math.round(performance.now() - start) };
};

export default function useApiHealth() {
  const [state, setState] = useState({ results: [], history: [] });

  useEffect(() => {
    let live = true;
    const run = async () => {
      const results = await Promise.all(PROBES.map(probe));
      const average = Math.round(results.reduce((t, r) => t + r.ms, 0) / results.length);
      const time = new Date().toLocaleTimeString("en-IN");
      if (live) setState((s) => ({ results, history: [...s.history, { time, value: average, v: average }].slice(-20) }));
    };
    run();
    const timer = setInterval(run, 30000);
    return () => { live = false; clearInterval(timer); };
  }, []);

  const { results, history } = state;
  return {
    results,
    history,
    failed: results.filter((r) => !r.ok),
    latency: history.length ? history[history.length - 1].value : null,
  };
}