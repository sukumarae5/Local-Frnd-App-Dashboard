import React, { useEffect, useState } from "react";
import axios from "axios";
import * as api from "../../api/BannersApi";
import { errorText, titleCase } from "./useBanners";

// Mirrors BANNER_STATUS_TRANSITIONS in the backend (Archive is its own button).
const NEXT = { DRAFT: ["ACTIVE"], SCHEDULED: ["ACTIVE", "PAUSED"], ACTIVE: ["PAUSED", "EXPIRED"], PAUSED: ["ACTIVE"] };
const CATEGORIES = ["COIN_OFFER", "PREMIUM", "REFERRAL", "SUBSCRIPTION", "OTHER"];
const POSITIONS = ["TOP_SLIDER", "MIDDLE_BANNER", "BOTTOM_BANNER"];
const AUDIENCES = ["ALL_USERS", "NEW_USERS", "EXISTING_USERS", "CUSTOM"];
const PLATFORMS = ["ANDROID", "IOS", "WEB"];
const input = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm";

const toInput = (v) => {
  if (!v) return "";
  const d = new Date(v);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function BannerForm({ banner, bannerType, onClose, onSaved }) {
  const isEdit = Boolean(banner.publicId);
  const [form, setForm] = useState({
    title: banner.title || "",
    appAudience: banner.appAudience || "users",
    category: banner.category || "OTHER",
    position: banner.position || "TOP_SLIDER",
    audience: banner.audience || "ALL_USERS",
    region: banner.region || "GLOBAL",
    deepLink: banner.deepLink || "",
    campaignValue: banner.campaignValue || "",
    priority: banner.priority || 5,
    status: banner.status || "ACTIVE",
    startAt: toInput(banner.startAt),
    endAt: toInput(banner.endAt),
  });
  const [platforms, setPlatforms] = useState(banner.platforms || ["ANDROID", "IOS"]);
  const [image, setImage] = useState(null);
  const [coupons, setCoupons] = useState([]);
  const [tapAction, setTapAction] = useState(
    !banner.deepLink ? "none" : banner.deepLink.startsWith("coupon:") ? "coupon" : "link"
  );

  useEffect(() => {
    axios
      .get(`${process.env.REACT_APP_API}/api/recharge-offers`, { params: { limit: 100 } })
      .then((res) => setCoupons(res.data.data.offers.filter((o) => ["ACTIVE", "SCHEDULED"].includes(o.status))))
      .catch(() => setCoupons([]));
  }, []);
  const [busy, setBusy] = useState(false);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const statuses = isEdit ? [banner.status, ...(NEXT[banner.status] || [])] : ["ACTIVE", "DRAFT"];

  const submit = async (e) => {
    e.preventDefault();
    if (!isEdit && !image) return alert("Banner image is required");
    if (!platforms.length) return alert("Select at least one platform");
    if (tapAction === "coupon" && !form.deepLink.startsWith("coupon:")) return alert("Select the coupon to promote");
    if (tapAction === "link" && !/^https?:\/\//.test(form.deepLink)) return alert("The web link must start with https://");
    if (form.startAt && form.endAt && new Date(form.endAt) < new Date(form.startAt)) return alert("End date must be after start date");

    // Send every field: the backend resets omitted ones to their defaults on update.
    const data = new FormData();
    const values = { ...form, bannerType, status: isEdit ? banner.status : form.status };
    if (bannerType !== "HOME") delete values.position;
    Object.entries(values).forEach(([key, value]) => {
      const isDate = key === "startAt" || key === "endAt";
      if (isDate && !value) return;
      data.append(key, isDate ? new Date(value).toISOString() : value);
    });
    platforms.forEach((p, i) => data.append(`platforms[${i}]`, p));
    if (image) data.append("image", image);

    setBusy(true);
    try {
      if (isEdit) {
        await api.updateBanner(banner.publicId, data);
        if (form.status !== banner.status) await api.setBannerStatus(banner.publicId, form.status);
      } else {
        await api.createBanner(data);
      }
      onSaved();
      onClose();
    } catch (err) {
      alert(errorText(err));
      setBusy(false);
    }
  };

  const select = (label, name, options) => (
    <label className="text-xs text-slate-500">
      {label}
      <select name={name} value={form[name]} onChange={set} className={input}>
        {options.map((o) => (
          <option key={o} value={o}>
            {titleCase(o).replaceAll("_", " ")}
          </option>
        ))}
      </select>
    </label>
  );
  const field = (label, name, props) => (
    <label className="text-xs text-slate-500">
      {label}
      <input name={name} value={form[name]} onChange={set} className={input} {...props} />
    </label>
  );

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={submit} className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">{isEdit ? "Edit Banner" : "Add Banner"}</h2>
        <div className="grid grid-cols-2 gap-3">
          {field("Title", "title", { required: true, minLength: 2, maxLength: 150 })}
          <label className="text-xs text-slate-500">
            Who sees it in the app
            <select
              name="appAudience"
              value={form.appAudience}
              onChange={(e) => {
                // Coupons are only for users who recharge.
                const dropCoupon = e.target.value !== "users" && tapAction === "coupon";
                if (dropCoupon) setTapAction("none");
                setForm({ ...form, appAudience: e.target.value, ...(dropCoupon && { deepLink: "" }) });
              }}
              className={input}
            >
              <option value="users">Male (users)</option>
              <option value="rjs">Female (RJs)</option>
              <option value="all">Both</option>
            </select>
          </label>
          {select("Category", "category", CATEGORIES)}
          {bannerType === "HOME" && select("Position", "position", POSITIONS)}
          {select("Audience", "audience", AUDIENCES)}
          {field("Priority (1 = first)", "priority", { type: "number", min: 1, max: 10, required: true })}
          {select("Status", "status", statuses)}
          {field("Starts", "startAt", { type: "datetime-local" })}
          {field("Ends", "endAt", { type: "datetime-local" })}
          <label className="text-xs text-slate-500">
            When the user taps it
            <select
              value={tapAction}
              onChange={(e) => {
                setTapAction(e.target.value);
                setForm({ ...form, deepLink: "" });
              }}
              className={input}
            >
              <option value="none">Do nothing</option>
              {form.appAudience === "users" && <option value="coupon">Apply a coupon</option>}
              <option value="link">Open a web link</option>
            </select>
          </label>
          {tapAction === "coupon" && (
            <label className="text-xs text-slate-500">
              Coupon to promote
              <select name="deepLink" value={form.deepLink} onChange={set} className={input}>
                <option value="">Select a coupon</option>
                {coupons.map((c) => (
                  <option key={c.publicId} value={`coupon:${c.couponCode}`}>
                    {c.couponCode} - {c.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {tapAction === "link" && field("Web link", "deepLink", { maxLength: 500, placeholder: "https://" })}
          {field("Subtitle (second line on the banner)", "campaignValue", { maxLength: 150, placeholder: "Use NY50 for 50 extra coins" })}
          {field("Region", "region", { required: true, maxLength: 100 })}
          <label className="text-xs text-slate-500">
            Image {isEdit && "(leave empty to keep)"}
            <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} className={input} />
          </label>
        </div>
        <div className="mt-3 flex gap-4 text-sm text-slate-600">
          {PLATFORMS.map((p) => (
            <label key={p} className="flex items-center gap-1">
              <input
                type="checkbox"
                checked={platforms.includes(p)}
                onChange={() => setPlatforms(platforms.includes(p) ? platforms.filter((x) => x !== p) : [...platforms, p])}
              />
              {p}
            </label>
          ))}
        </div>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600">
            Cancel
          </button>
          <button disabled={busy} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-60">
            {busy ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
