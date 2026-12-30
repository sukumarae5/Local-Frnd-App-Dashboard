import axios from "axios";

const BASE = `${process.env.REACT_APP_API}/api`;
// The token is added by api/setupAxios.
export const api = async (method, path, data, params) =>
  (await axios({ method, url: `${BASE}${path}`, data, params })).data.data;

export const errorText = (e) => e.response?.data?.message || e.message;

// The access token always carries the role code; the saved "user" object may not.
export const getRoleCode = () => {
  try {
    const part = localStorage.getItem("token").split(".")[1];
    return JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))).role;
  } catch {
    return null;
  }
};
