import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, errorText, getRoleCode } from "api/adminPanelApi";
import { MdAdd, MdEdit, MdDelete } from "react-icons/md";
import { card, input, btn, link, iconBtn, Modal, PageHeader, useConfirm } from "components/common/adminUi";

const ROLES = { super_admin: "Super admin", admin: "Admin", support: "Support" };
const EMPTY = { fullName: "", email: "", password: "", roleCode: "admin", status: "active" };

export default function AdminRoles() {
  const allowed = getRoleCode() === "super_admin";
  const [data, setData] = useState({ items: [], pagination: {} });
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [dialog, ask] = useConfirm();
  const close = useCallback(() => { setOpen(false); setForm(EMPTY); setError(""); }, []);

  const load = useCallback(
    () => api("get", "/admins/", null, { page, limit: 20 }).then(setData).catch((e) => setError(errorText(e))),
    [page]
  );
  useEffect(() => { if (allowed) load(); }, [allowed, load]);

  const run = async (action, done) => {
    setError("");
    try { await action(); toast.success(done); await load(); } catch (e) { setError(errorText(e)); }
  };
  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  const save = (e) => {
    e.preventDefault();
    const { publicId, fullName, email, password, roleCode, status } = form;
    run(async () => {
      if (publicId) {
        const me = JSON.parse(localStorage.getItem("user"))?.email === email;
        await api("patch", `/admins/${publicId}`, me ? { fullName } : { fullName, roleCode, status });
        if (password) await api("patch", `/admins/${publicId}/password`, { newPassword: password });
      } else {
        await api("post", "/admins/", { fullName, email, password, roleCode });
      }
      close();
    }, publicId ? "Admin updated" : "Admin added");
  };

  if (!allowed) return <p className="text-gray-500">Only a super admin can manage admin accounts.</p>;

  return (
    <div className="space-y-4 text-gray-800 dark:text-gray-100">
      <PageHeader title="Admins and access" subtitle="Who can sign in to the dashboard, and what they can do">
        <button type="button" className={`${btn} flex items-center gap-1`} onClick={() => { close(); setOpen(true); }}><MdAdd /> Add admin</button>
      </PageHeader>
      {error && !open && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {dialog}
      {open && (
      <Modal title={form.publicId ? "Edit admin" : "Add admin"} onClose={close}>
      <form onSubmit={save} className="flex flex-col gap-3">
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <input className={input} placeholder="Full name" value={form.fullName} onChange={set("fullName")} required minLength={2} />
        <input className={input} type="email" placeholder="Email" value={form.email} onChange={set("email")} required disabled={!!form.publicId} />
        <input className={input} type="password" autoComplete="new-password" minLength={8} required={!form.publicId}
          placeholder={form.publicId ? "New password (optional)" : "Password"} value={form.password} onChange={set("password")} />
        <select className={input} value={form.roleCode} onChange={set("roleCode")}>
          {Object.entries(ROLES).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
        </select>
        {form.publicId && (
          <select className={input} value={form.status} onChange={set("status")}>
            <option value="active">Active</option><option value="inactive">Inactive</option><option value="locked">Locked</option>
          </select>
        )}
        <button className={btn}>{form.publicId ? "Save changes" : "Add admin"}</button>
        <button type="button" className={link} onClick={close}>Cancel</button>
      </form>
      </Modal>
      )}
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-left text-sm">
          <thead><tr className="text-gray-500"><th className="py-2">Name</th><th>Email</th><th>Role</th><th>Status</th><th /></tr></thead>
          <tbody>
            {data.items.map((a) => (
              <tr key={a.publicId} className="border-t border-gray-100 dark:border-gray-700">
                <td className="py-2">{a.fullName}</td><td>{a.email}</td><td>{ROLES[a.roleCode] || a.role}</td><td>{a.status}</td>
                <td className="space-x-3 text-right">
                  <button type="button" title="Edit" aria-label={`Edit ${a.fullName}`} className={iconBtn} onClick={() => { close(); setForm({ ...EMPTY, ...a, password: "" }); setOpen(true); }}><MdEdit /></button>
                  <button data-manage type="button" title="Remove" aria-label={`Remove ${a.fullName}`} className={iconBtn} onClick={async () => (await ask({ title: "Remove admin?", message: `${a.fullName} will lose dashboard access.`, action: "Remove", destructive: true })) && run(() => api("delete", `/admins/${a.publicId}`), "Admin removed")}><MdDelete className="text-red-600" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.pagination.totalPages > 1 && (
        <div className="flex gap-4">
          <button type="button" className={link} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <button type="button" className={link} disabled={page >= data.pagination.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
