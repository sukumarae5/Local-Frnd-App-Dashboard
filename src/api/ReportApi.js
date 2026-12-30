import axios from "axios";

const API = `${process.env.REACT_APP_API}/api`;

// every page of an admin list (100 per request)
export const getAllPages = async (path, key, params = {}) => {
  const all = [];
  for (let page = 1; ; page += 1) {
    const { data } = await axios.get(`${API}/${path}`, { params: { ...params, page, limit: 100 } });
    all.push(...data.data[key]);
    const info = data.data.pagination || data.data.meta || {};
    if (!data.data[key].length || all.length >= (info.total ?? 0)) return all;
  }
};
export const getPaymentDashboard = async () => (await axios.get(`${API}/payments/dashboard`)).data.data;