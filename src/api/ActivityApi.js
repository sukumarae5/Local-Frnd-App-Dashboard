import axios from "axios";

const API = `${process.env.REACT_APP_API}/api/activity`;
const get = async (path, params) => (await axios.get(`${API}${path}`, { params })).data.data;

export const getStats = () => get("/stats");
export const getFeed = () => get("/feed", { limit: 10 });
export const getLogs = (params) => get("/logs", params);
export const getAnalytics = () => get("/analytics");
export const getTelemetry = (userId) => get(`/users/${userId}/telemetry`);
export const endSession = (id) => axios.patch(`${API}/sessions/${id}/end`);