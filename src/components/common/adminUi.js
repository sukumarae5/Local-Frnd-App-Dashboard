import React, { useCallback, useEffect, useState } from "react";
import { MdClose } from "react-icons/md";

export const card = "rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800";
export const input = "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100";
export const btn = "rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50";
export const link = "text-sm font-medium text-primary-600 dark:text-primary-400";
export const danger = "text-sm font-medium text-red-600";

export const Avatar = ({ user, size = "h-10 w-10" }) =>
  user.avatarUrl ? (
    <img src={user.avatarUrl} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
  ) : (
    <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-primary-50 font-semibold text-primary-600`}>
      {(user.fullName || "?")[0].toUpperCase()}
    </span>
  );

export const avatarKind = (u) => (!u.avatarUrl ? "No picture" : u.isCustomAvatar ? "Custom photo" : "App avatar");

export const iconBtn = "rounded-lg border border-gray-300 p-2 text-lg disabled:opacity-50 dark:border-gray-600";

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" aria-label={title}
        className="max-h-full w-full max-w-md overflow-y-auto rounded-xl bg-white p-5 text-gray-800 shadow-xl dark:bg-gray-800 dark:text-gray-100">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose}><MdClose /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{title}</h1>
        <p className="text-sm text-gray-500">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

export const Skeleton = ({ count = 4, className = "h-28" }) => (
  <div role="status" aria-label="Loading" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className={`${className} animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700`} />
    ))}
  </div>
);

// Replaces window.confirm and window.prompt. ask() resolves to false/null on cancel.
export function useConfirm() {
  const [box, setBox] = useState(null);
  const [text, setText] = useState("");
  const ask = (options) => new Promise((resolve) => { setText(""); setBox({ ...options, resolve }); });
  const close = useCallback(() => setBox((b) => { b?.resolve(b.input ? null : false); return null; }), []);
  const submit = (e) => {
    e.preventDefault();
    box.resolve(box.input ? text.trim() : true);
    setBox(null);
  };
  const dialog = box && (
    <Modal title={box.title} onClose={close}>
      <form onSubmit={submit} className="space-y-3">
        <p className="text-sm text-gray-600 dark:text-gray-300">{box.message}</p>
        {box.input && <textarea autoFocus required minLength={5} maxLength={300} aria-label={box.input} placeholder={box.input} className={`${input} w-full`} value={text} onChange={(e) => setText(e.target.value)} />}
        <div className="flex justify-end gap-3">
          <button type="button" className={link} onClick={close}>Cancel</button>
          <button className={box.destructive ? `${btn} !bg-red-600` : btn}>{box.action}</button>
        </div>
      </form>
    </Modal>
  );
  return [dialog, ask];
}
