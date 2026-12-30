import axios from "axios";

const API = `${process.env.REACT_APP_API}/api/rj-earnings`;
const data = async (request) => (await request).data.data;

export const getEarnings = (params) => data(axios.get(API, { params }));
export const getEarningDetail = (id) => data(axios.get(`${API}/${id}`));
export const getStatement = (id) => data(axios.get(`${API}/${id}/statement`));
export const payout = (id, amount) => axios.post(`${API}/${id}/payout`, { amount });
export const addBonus = (id, amount) => axios.post(`${API}/${id}/bonus`, { amount });
export const setCommission = (id, commissionRate) => axios.patch(`${API}/${id}/commission`, { commissionRate });
export const getRjTransactions = (id, params) => data(axios.get(`${API}/${id}/transactions`, { params }));
export const getRingsSummary = () => data(axios.get(`${process.env.REACT_APP_API}/api/rj/rings-summary`));
