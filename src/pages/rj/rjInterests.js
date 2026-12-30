import axios from "axios";

const BASE = `${process.env.REACT_APP_API}/api`;

export const getInterests = async () =>
  (await axios.get(`${BASE}/admin/interest-categories`, { params: { limit: 100 } })).data.data.items;

// { rjId: [interest names] } built from the existing "RJs in this interest" API
export const getRjInterestMap = async () => {
  const map = {};
  for (const interest of await getInterests()) {
    for (let page = 1; ; page += 1) {
      const { data } = await axios.get(`${BASE}/rj-interests/admin/category/${interest.publicId}`, { params: { page, limit: 100 } });
      const items = data.data.items || [];
      items.forEach((item) => (map[item.rj.id] = [...(map[item.rj.id] || []), interest.name]));
      if (items.length < 100) break;
    }
  }
  return map;
};

export const addInterest = (rjId, publicId) =>
  axios.post(`${BASE}/rj-interests/admin/assign`, { rjId: Number(rjId), interestCategoryPublicId: publicId });
export const removeInterest = (rjId, publicId) =>
  axios.delete(`${BASE}/rj-interests/admin/${rjId}/${publicId}`);