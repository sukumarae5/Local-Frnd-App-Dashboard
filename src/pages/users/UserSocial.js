import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, errorText } from "api/adminPanelApi";
import { Avatar, avatarKind, card, input, link, danger, PageHeader, Skeleton, useConfirm } from "components/common/adminUi";

const TABS = { friends: "Friends", statuses: "Statuses", conversations: "Chats" };

export default function UserSocial() {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("friends");
  const [result, setResult] = useState({ key: "", rows: null });
  const [chat, setChat] = useState(null);
  const [error, setError] = useState("");
  const [dialog, ask] = useConfirm();
  const key = user ? `${user.id}/${tab}` : "";
  const rows = result.key === key ? result.rows : null;

  useEffect(() => {
    let stale = false;
    const timer = setTimeout(() => {
      api("get", "/users/", null, { search: search || undefined, limit: 20 })
        .then((d) => !stale && setUsers(d.users))
        .catch((e) => !stale && setError(errorText(e)));
    }, 300);
    return () => { stale = true; clearTimeout(timer); };
  }, [search]);

  useEffect(() => {
    setChat(null);
    setError("");
    if (!key) return undefined;
    let stale = false;
    api("get", `/admin/social/users/${key}`)
      .then((d) => !stale && setResult({ key, rows: d }))
      .catch((e) => !stale && setError(errorText(e)));
    return () => { stale = true; };
  }, [key]);

  const loadMessages = async (conversation, reason, before) => {
    try {
      const page = await api("get", `/admin/social/conversations/${conversation.id}/messages`, null, { reason, before });
      setChat((old) => ({
        conversation, reason, more: page.length === 50,
        messages: before ? [...page, ...old.messages] : page,
      }));
    } catch (e) {
      setError(errorText(e));
    }
  };

  const openChat = async (conversation) => {
    const reason = await ask({ title: "Open private chat", message: "Your reason is recorded.", input: "Why are you opening this chat?", action: "Open chat" });
    if (reason) loadMessages(conversation, reason);
  };

  const removeStatus = async (status) => {
    if (!(await ask({ title: "Delete status?", message: "It will be removed for everyone.", action: "Delete", destructive: true }))) return;
    try {
      await api("delete", `/admin/social/statuses/${status.id}`);
      toast.success("Status deleted");
      setResult((r) => ({ ...r, rows: r.rows.filter((s) => s.id !== status.id) }));
    } catch (e) {
      setError(errorText(e));
    }
  };

  const renderRow = (row) => {
    if (tab === "statuses") {
      return (
        <li key={row.id} className="flex gap-3 py-3">
          {row.mediaUrl && (row.isVideo
            ? <video src={row.mediaUrl} controls className="h-32 w-24 rounded-lg object-cover" />
            : <img src={row.mediaUrl} alt="" className="h-32 w-24 rounded-lg object-cover" />)}
          <div className="flex-1">
            {row.text && <p className="inline-block rounded-lg px-3 py-2 text-white" style={{ background: row.backgroundColor || "#4f46e5" }}>{row.text}</p>}
            <p>{row.caption}</p>
            <p className="text-sm text-gray-500">{new Date(row.createdAt).toLocaleString()}, {row.views} views, {row.expired ? "expired" : "live"}</p>
          </div>
          <button type="button" className={danger} onClick={() => removeStatus(row)}>Delete</button>
        </li>
      );
    }
    const other = row.friend || row.other;
    return (
      <li key={row.id} className="flex items-center gap-3 py-3">
        <Avatar user={other} />
        <div className="flex-1">
          <p className="font-medium">{other.fullName || other.displayCode}</p>
          <p className="text-sm text-gray-500">
            {tab === "friends"
              ? `${row.status}${row.status === "pending" ? (row.sentByThisUser ? ", sent" : ", received") : ""}`
              : `${row.messages} messages${row.reports ? `, ${row.reports} reports` : ""}`}
          </p>
        </div>
        {tab === "conversations" && <button type="button" className={link} onClick={() => openChat(row)}>Open chat</button>}
      </li>
    );
  };

  return (
    <div className="space-y-4 text-gray-800 dark:text-gray-100">
      {dialog}
      <PageHeader title="Friends, status & chats" subtitle="Look up a user's activity" />
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <div className={card}>
        <input className={`${input} w-full`} placeholder="Search users" value={search} onChange={(e) => setSearch(e.target.value)} />
        <ul className="mt-3 max-h-[70vh] overflow-y-auto">
          {users.map((u) => (
            <li key={u.id}>
              <button type="button" onClick={() => setUser(u)}
                className={`flex w-full items-center gap-3 rounded-lg p-2 text-left ${user?.id === u.id ? "bg-primary-50 dark:bg-gray-700" : ""}`}>
                <Avatar user={u} />
                <span>
                  <span className="block font-medium">{u.fullName || u.displayCode}</span>
                  <span className="text-xs text-gray-500">{avatarKind(u)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className={card}>
        {error && <p role="alert" className="mb-2 text-sm text-red-600">{error}</p>}
        {!user ? <p className="text-gray-500">Select a user to see their friends, statuses and chats.</p> : (
          <>
            <div className="flex items-center gap-3">
              <Avatar user={user} size="h-16 w-16" />
              <div><h1 className="text-lg font-semibold">{user.fullName || user.displayCode}</h1><p className="text-sm text-gray-500">{avatarKind(user)}</p></div>
            </div>
            <div className="mt-4 flex gap-4 border-b border-gray-200 dark:border-gray-700">
              {Object.entries(TABS).map(([id, label]) => (
                <button type="button" key={id} onClick={() => setTab(id)}
                  className={`pb-2 text-sm font-medium ${tab === id ? "border-b-2 border-primary-600 text-primary-600" : "text-gray-500"}`}>{label}</button>
              ))}
            </div>
            {chat ? (
              <div className="mt-3">
                <button type="button" className={link} onClick={() => setChat(null)}>Back to chats</button>
                <div className="mt-3 flex max-h-[60vh] flex-col gap-2 overflow-y-auto">
                  {chat.more && <button type="button" className={link} onClick={() => loadMessages(chat.conversation, chat.reason, chat.messages[0].id)}>Load older messages</button>}
                  {chat.messages.map((m) => (
                    <div key={m.id} className={`max-w-[75%] break-words rounded-xl px-3 py-2 ${m.senderId === user.id ? "self-end bg-primary-100 dark:bg-primary-900" : "self-start bg-gray-100 dark:bg-gray-700"}`}>
                      {m.deleted ? <em>Deleted message</em> : <p>{m.content}</p>}
                      {m.mediaUrl && <a className={link} href={m.mediaUrl} target="_blank" rel="noreferrer">Open {m.type}</a>}
                      <p className="text-xs text-gray-500">{new Date(m.sentAt).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : !rows ? error ? null : <div className="mt-3"><Skeleton /></div>
              : rows.length === 0 ? <p className="mt-3 text-gray-500">Nothing here yet.</p>
              : <ul className="divide-y divide-gray-100 dark:divide-gray-700">{rows.map(renderRow)}</ul>}
          </>
        )}
      </div>
      </div>
    </div>
  );
}
