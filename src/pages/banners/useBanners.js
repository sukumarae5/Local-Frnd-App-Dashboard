import { useCallback, useEffect, useState } from "react";
import * as api from "../../api/BannersApi";

export const errorText = (err) =>
  (Array.isArray(err.response?.data?.details) && err.response.data.details.join(", ")) ||
  err.response?.data?.message ||
  err.message;

export const titleCase = (v = "") => v.charAt(0) + v.slice(1).toLowerCase();

// List, stats and row actions shared by both banner pages.
export default function useBanners(bannerType, params) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState({});
  const [version, setVersion] = useState(0);
  const [details, setDetails] = useState(null);
  const [editing, setEditing] = useState(null); // null closed, {} new, banner edit
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const key = JSON.stringify(params);

  useEffect(() => {
    let live = true;
    api
      .listBanners({ bannerType, sortBy: "priority", sortOrder: "asc", ...JSON.parse(key) })
      .then((res) => {
        if (!live) return;
        setItems(res.items);
        setTotal(res.pagination.total);
      })
      .catch((err) => live && alert(errorText(err)));
    api.bannerSummary(bannerType).then((s) => live && setSummary(s)).catch(() => {});
    return () => {
      live = false;
    };
  }, [bannerType, key, version]);

  const run = async (action) => {
    try {
      await action();
    } catch (err) {
      alert(errorText(err));
    }
    reload();
  };

  const openDetails = (row) =>
    api
      .getBanner(row.publicId)
      .then((b) =>
        setDetails({
          ...b,
          id: b.displayCode,
          name: b.title,
          campaignName: b.title,
          creativeImage: b.imageUrl,
          category: b.category,
          redirectAction: b.deepLink || "-",
          audience: (b.audience || "-").replaceAll("_", " "),
          views: String(b.impressionsCount ?? 0),
          clicks: String(b.clicksCount ?? 0),
          ctr: `${b.ctr}%`,
          auditLog: (b.auditLogs || []).map((log) => ({
            title: log.action.replaceAll("_", " "),
            date: new Date(log.createdAt).toLocaleString(),
            note: log.note || log.performedByAdmin?.fullName,
            tone: "primary",
          })),
        })
      )
      .catch((err) => alert(errorText(err)));

  const openEdit = (row) =>
    api
      .getBanner(row.publicId)
      .then((b) => {
        setDetails(null);
        setEditing(b);
      })
      .catch((err) => alert(errorText(err)));

  const remove = (row) => {
    if (window.confirm(`Delete "${row.name}"?`)) run(() => api.deleteBanner(row.publicId));
  };
  const removeMany = (ids) => {
    if (window.confirm(`Delete ${ids.length} banner(s)?`))
      run(async () => {
        const results = await api.bulkDeleteBanners(ids);
        const failed = results.filter((r) => !r.success);
        if (failed.length) alert(failed.map((r) => r.error).join("\n"));
      });
  };
  const archive = (banner) => {
    if (!window.confirm(`Archive "${banner.name}"?`)) return;
    setDetails(null);
    run(() => api.setBannerStatus(banner.publicId, "ARCHIVED"));
  };

  return { items, total, summary, reload, details, setDetails, openDetails, editing, setEditing, openEdit, remove, removeMany, archive };
}
