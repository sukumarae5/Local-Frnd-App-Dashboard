import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api, errorText, getRoleCode } from "api/adminPanelApi";
import { MdAdd, MdEdit, MdDelete, MdVisibility, MdVisibilityOff, MdPeople } from "react-icons/md";
import { card, input, btn, link, iconBtn, Modal, PageHeader, Skeleton, useConfirm } from "components/common/adminUi";

const EMPTY = { name: "", gender: "female", sortOrder: 0, isActive: true };
const SORTS = {
  order: ["App order", (a, b) => a.sortOrder - b.sortOrder],
  popular: ["Most used", (a, b) => b.users - a.users],
  least: ["Least used", (a, b) => a.users - b.users],
  recent: ["Popular with new users", (a, b) => b.newUsers30d - a.newUsers30d],
};
const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

export default function Avatars() {
  const canEdit = ["super_admin", "admin"].includes(getRoleCode());
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState({ search: "", gender: "", sort: "order" });
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [fileKey, setFileKey] = useState(0);
  const [viewing, setViewing] = useState(null);
  const [open, setOpen] = useState(false);
  const [dialog, ask] = useConfirm();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    () => api("get", "/avatars/stats").then(setData).catch((e) => setError(errorText(e))),
    []
  );
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!file) return setPreview("");
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const shown = useMemo(
    () => (data?.avatars || [])
      .filter((a) => a.name.toLowerCase().includes(filter.search.toLowerCase()) && (!filter.gender || a.gender === filter.gender))
      .sort(SORTS[filter.sort][1]),
    [data, filter]
  );

  const reset = useCallback(() => { setOpen(false); setForm(EMPTY); setFile(null); setFileKey((k) => k + 1); setError(""); }, []);
  const openForm = (avatar) => { reset(); setForm(avatar); setOpen(true); };
  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const setF = (name) => (e) => setFilter({ ...filter, [name]: e.target.value });

  const run = async (action, done) => {
    setBusy(true);
    setError("");
    try { await action(); toast.success(done); await load(); } catch (e) { setError(errorText(e)); }
    setBusy(false);
  };

  const save = (e) => {
    e.preventDefault();
    const body = new FormData();
    ["name", "gender", "sortOrder", ...(form.id ? ["isActive"] : [])].forEach((k) => body.append(k, form[k]));
    if (file) body.append("image", file);
    run(async () => {
      await api(form.id ? "put" : "post", form.id ? `/avatars/${form.id}` : "/avatars", body);
      reset();
    }, form.id ? "Avatar updated" : "Avatar added");
  };

  const remove = async (a) => {
    const ok = await ask({ title: `Delete ${a.name}?`, message: `${a.users} users have this avatar and will keep it.`, action: "Delete", destructive: true });
    if (ok) run(() => api("delete", `/avatars/${a.id}`), "Avatar deleted");
  };

  const showUsers = async (a) => {
    try {
      setViewing({ avatar: a, users: await api("get", `/avatars/${a.id}/users`) });
    } catch (e) {
      setError(errorText(e));
    }
  };

  if (!data) return error ? <p role="alert" className="text-red-600">{error}</p> : <Skeleton count={8} />;
  const { totals, avatars } = data;
  const tiles = [
    ["Users", totals.users],
    ["Using an app avatar", totals.appAvatar],
    ["Using a custom photo", totals.customPhoto],
    ["No picture", totals.noPicture],
  ];
  const unused = avatars.filter((a) => a.isActive && !a.users).length;

  return (
    <div className="space-y-4 text-gray-800 dark:text-gray-100">
      <PageHeader title="Avatars" subtitle="Pictures users can choose in the app, and how many use each">
        {canEdit
          ? <button data-manage type="button" className={`${btn} flex items-center gap-1`} onClick={() => openForm(EMPTY)}><MdAdd /> Add avatar</button>
          : <span className="text-sm text-gray-500">View only for your role</span>}
      </PageHeader>
      {error && !open && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(([label, value], i) => (
          <div key={label} className={card}>
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-semibold">{value.toLocaleString("en-IN")}</p>
            {i > 0 && <p className="text-xs text-gray-500">{percent(value, totals.users)}% of users</p>}
          </div>
        ))}
      </div>
      <p className="text-sm text-gray-500">
        {avatars.length} avatars, {unused} shown in the app but unused.
        {totals.onRemovedAvatar > 0 && ` ${totals.onRemovedAvatar} users still have a deleted avatar.`}
      </p>

      {dialog}
      {open && (
        <Modal title={form.id ? "Edit avatar" : "Add avatar"} onClose={reset}>
        <form onSubmit={save} className="flex flex-col gap-3">
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          {(preview || form.imageUrl) && <img src={preview || form.imageUrl} alt="Preview" className="h-24 w-24 self-center rounded-full object-cover" />}
          <input className={input} placeholder="Name" value={form.name} onChange={set("name")} required maxLength={100} />
          <select className={input} value={form.gender} onChange={set("gender")}>
            <option value="female">Female</option><option value="male">Male</option><option value="unisex">Unisex</option>
          </select>
          <label className="text-sm">Order <input className={`${input} w-20`} type="number" min="0" value={form.sortOrder} onChange={set("sortOrder")} /></label>
          <input key={fileKey} type="file" accept="image/jpeg,image/png,image/webp" required={!form.id} onChange={(e) => setFile(e.target.files[0])} />
          {form.id && <label className="text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Shown in app</label>}
          <button className={btn} disabled={busy}>{busy ? "Saving" : form.id ? "Save changes" : "Add avatar"}</button>
          <button type="button" className={link} onClick={reset}>Cancel</button>
        </form>
        </Modal>
      )}

      <div className="flex flex-wrap gap-3">
        <input className={input} placeholder="Search by name" value={filter.search} onChange={setF("search")} />
        <select className={input} aria-label="Gender" value={filter.gender} onChange={setF("gender")}>
          <option value="">All genders</option><option value="female">Female</option><option value="male">Male</option><option value="unisex">Unisex</option>
        </select>
        <select className={input} aria-label="Sort" value={filter.sort} onChange={setF("sort")}>
          {Object.entries(SORTS).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>

      {viewing && (
        <div className={card}>
          <div className="flex justify-between">
            <strong>{viewing.avatar.name}: latest {viewing.users.length} of {viewing.avatar.users} users</strong>
            <button type="button" className={link} onClick={() => setViewing(null)}>Close</button>
          </div>
          <p className="mt-2 text-sm">{viewing.users.map((u) => u.fullName || u.displayCode).join(", ") || "No users yet."}</p>
        </div>
      )}

      {shown.length === 0 && <p className="text-gray-500">No avatars match.</p>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {shown.map((a) => (
          <div key={a.id} className={`${card} text-center`}>
            <img src={a.imageUrl} alt={a.name} loading="lazy" className="mx-auto h-24 w-24 rounded-full object-cover" />
            <p className="mt-2 font-medium">{a.name}</p>
            <p className="text-xs text-gray-500">{a.gender}, {a.isActive ? "shown" : "hidden"}</p>
            <p className="mt-2 text-lg font-semibold">{a.users} {a.users === 1 ? "user" : "users"}</p>
            <div className="h-1.5 rounded bg-gray-200 dark:bg-gray-700">
              <div className="h-1.5 rounded bg-primary-600" style={{ width: `${percent(a.users, totals.appAvatar)}%` }} />
            </div>
            <p className="text-xs text-gray-500">{percent(a.users, totals.appAvatar)}% of avatar users, {a.newUsers30d} joined in 30 days</p>
            {canEdit && (
              <div className="mt-3 flex justify-center gap-2">
                {[
                  ["Edit", <MdEdit />, () => openForm(a)],
                  [a.isActive ? "Hide" : "Show", a.isActive ? <MdVisibility /> : <MdVisibilityOff />, () => run(() => api("put", `/avatars/${a.id}`, { isActive: !a.isActive }), a.isActive ? "Avatar hidden" : "Avatar shown")],
                  ["Users", <MdPeople />, () => showUsers(a)],
                  ["Delete", <MdDelete className="text-red-600" />, () => remove(a)],
                ].map(([label, icon, onClick]) => (
                  <button type="button" key={label} title={label} aria-label={`${label} ${a.name}`} className={iconBtn} disabled={busy} onClick={onClick}>{icon}</button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
