import axios from "axios";

const base = `${process.env.REACT_APP_API}/api/admin/banners`;
const data = (res) => res.data?.data;

export const listBanners = (params) => axios.get(base, { params }).then(data);
export const bannerSummary = (bannerType) => axios.get(`${base}/stats/summary`, { params: { bannerType } }).then(data);
export const bannerDistribution = (bannerType) => axios.get(`${base}/stats/engagement-distribution`, { params: { bannerType } }).then(data);
export const bannerTop = (bannerType) => axios.get(`${base}/stats/top-performing`, { params: { bannerType, limit: 3 } }).then(data);
export const getBanner = (id) => axios.get(`${base}/${id}`).then(data);
export const createBanner = (form) => axios.post(base, form).then(data);
export const updateBanner = (id, form) => axios.put(`${base}/${id}`, form).then(data);
export const setBannerStatus = (id, status) => axios.patch(`${base}/${id}/status`, { status }).then(data);
export const deleteBanner = (id) => axios.delete(`${base}/${id}`).then(data);
export const bulkDeleteBanners = (publicIds) => axios.post(`${base}/bulk-delete`, { publicIds }).then(data);
