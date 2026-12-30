import axios from "axios";

const API = `${process.env.REACT_APP_API}/api/wallet`;
const data = async (request) => (await request).data.data;

export const getWallets = (params) => data(axios.get(API, { params }));
export const getWallet = (id) => data(axios.get(`${API}/${id}`));
export const getTransactions = (id, params) =>
  data(axios.get(`${API}/${id}/transactions`, { params }));
export const moveMoney = (id, type, body) =>
  axios.post(`${API}/${id}/${type}`, body); // type: credit or debit
export const setFrozen = (id, isFrozen) =>
  axios.patch(`${API}/${id}/freeze`, { isFrozen });