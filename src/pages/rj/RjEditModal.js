import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import { getInterests, getRjInterestMap, addInterest, removeInterest } from "./rjInterests";

const API = `${process.env.REACT_APP_API}/api/rj`;
const input = "mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm";

export default function RjEditModal({ rj, onClose, onSaved }) {
  const [interests, setInterests] = useState([]);
  const [selected, setSelected] = useState([]);
  const [initial, setInitial] = useState([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    bio: rj.bio || "",
    tier: rj.tier || "silver",
    experienceYears: rj.experienceYears ?? 0,
    commissionRate: rj.commissionRate ?? 0,
  });

  useEffect(() => {
    Promise.all([getInterests(), getRjInterestMap()])
      .then(([items, map]) => {
        const mine = items.filter((i) => map[rj.id]?.includes(i.name)).map((i) => i.publicId);
        setInterests(items);
        setSelected(mine);
        setInitial(mine);
      })
      .catch((e) => toast.error(e.response?.data?.message || e.message));
  }, [rj]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await axios.put(`${API}/${rj.id}`, {
        bio: form.bio.trim() || null,
        tier: form.tier,
        experienceYears: Number(form.experienceYears),
        commissionRate: Number(form.commissionRate),
      });
      for (const id of selected.filter((x) => !initial.includes(x))) await addInterest(rj.id, id);
      for (const id of initial.filter((x) => !selected.includes(x))) await removeInterest(rj.id, id);
      toast.success("RJ updated");
      onSaved();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={save} className="max-h-[90vh] w-full max-w-md space-y-3 overflow-y-auto rounded-2xl bg-white p-5 text-sm text-gray-600">
        <h2 className="text-lg font-semibold text-gray-800">Edit {rj.fullName}</h2>
        <label className="block">Bio<textarea className={input} name="bio" maxLength={1000} value={form.bio} onChange={change} /></label>
        <label className="block">Tier
          <select className={input} name="tier" value={form.tier} onChange={change}>
            {["silver", "gold", "platinum"].map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="block">Experience (years)<input className={input} type="number" min="0" max="60" name="experienceYears" value={form.experienceYears} onChange={change} /></label>
        <label className="block">Commission (%)<input className={input} type="number" min="0" max="100" step="0.01" name="commissionRate" value={form.commissionRate} onChange={change} /></label>
        {[["Selected interests", true], ["Not selected (tap to add)", false]].map(([title, isSelected]) => {
          const list = interests.filter((i) => selected.includes(i.publicId) === isSelected);
          return (
            <div key={title}>
              <p className="mb-1 font-medium">{title} ({list.length})</p>
              <div className="flex flex-wrap gap-2">
                {!list.length && <span className="text-gray-400">None</span>}
                {list.map((i) => (
                  <button type="button" key={i.publicId}
                    onClick={() => setSelected((ids) => (isSelected ? ids.filter((id) => id !== i.publicId) : [...ids, i.publicId]))}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${isSelected ? "bg-indigo-600 text-white" : "border border-gray-200 text-gray-600"}`}>
                    {i.name} {isSelected ? "✕" : "+"}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-gray-200 py-2">Cancel</button>
          <button disabled={busy} className="flex-1 rounded-xl bg-indigo-600 py-2 font-semibold text-white disabled:opacity-50">{busy ? "Saving..." : "Save"}</button>
        </div>
      </form>
    </div>
  );
}