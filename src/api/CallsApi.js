import axios from "axios";

const ADMIN = `${process.env.REACT_APP_API}/api/admin`;
const get = async (path, params) => (await axios.get(`${ADMIN}${path}`, { params })).data.data;

export const getCalls = (params) => get("/calls", params); // random, direct, local
export const getFriendCalls = (params) => get("/call-monitor/friend-calls", params);
export const getCallDetail = (id, friend) => get(friend ? `/call-monitor/friend-calls/${id}` : `/calls/${id}`);
export const getLiveCalls = () => get("/call-monitor/live");
export const getCallSummary = () => get("/call-monitor/summary");
export const forceEndCall = (id) => axios.post(`${ADMIN}/call-monitor/calls/${id}/force-end`);