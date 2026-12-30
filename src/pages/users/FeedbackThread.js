import React, { useEffect, useState } from "react";
import axios from "axios";
import { X } from "lucide-react";

// The conversation on one support request, with a reply box.
export default function FeedbackThread({ id, onClose, onReplied }) {
  const url = `${process.env.REACT_APP_API}/api/feedback/${id}/messages`;
  const [ticket, setTicket] = useState(null);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const failed = (err) => setError(err.response?.data?.message || err.message);

  useEffect(() => {
    axios.get(url).then((res) => setTicket(res.data.data)).catch(failed);
  }, [url]);

  const send = async () => {
    if (!reply.trim()) return;
    setSending(true);
    setError("");
    try {
      const res = await axios.post(url, { message: reply.trim() });
      setTicket(res.data.data);
      setReply("");
      onReplied();
    } catch (err) {
      failed(err);
    }
    setSending(false);
  };

  const bubble = (key, text, fromSupport, at) => (
    <div key={key} className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${fromSupport ? "ml-auto bg-violet-600 text-white" : "bg-gray-100 text-gray-800"}`}>
      <p className="whitespace-pre-wrap">{text}</p>
      <p className={`mt-1 text-[10px] ${fromSupport ? "text-violet-200" : "text-gray-400"}`}>{new Date(at).toLocaleString("en-IN")}</p>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-gray-100 p-4">
          <div>
            <h2 className="font-semibold text-gray-900">{ticket?.subject || "Support request"}</h2>
            <p className="text-xs text-gray-400">{ticket && `${ticket.ticketCode} · ${ticket.status.replace("_", " ")}`}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {!ticket && !error && <p className="text-sm text-gray-400">Loading...</p>}
          {ticket && bubble("first", ticket.message, false, ticket.createdAt)}
          {ticket?.messages.map((m) => bubble(m.id, m.body, m.fromSupport, m.createdAt))}
        </div>
        <div className="border-t border-gray-100 p-4">
          {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
          <textarea
            value={reply}
            maxLength={1000}
            rows={3}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Write your reply"
            className="w-full rounded-lg border border-gray-200 p-2 text-sm"
          />
          <div className="mt-2 flex justify-end">
            <button type="button" onClick={send} disabled={sending || !reply.trim()} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {sending ? "Sending..." : "Send reply"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
