import React, { useState } from "react";
import { X } from "lucide-react";

/**
 * Slide-in edit panel for a single row on the Coin Packages page.
 * Mirrors the reference design: banner with package ID, editable name/
 * coins/price fields, Best Seller & Featured Promotion toggles, an
 * Active/Draft status picker, and footer actions (Discard / Save).
 *
 * Purely presentational — same pattern as the other detail modals in
 * this app: open/close state and which row is selected both live in
 * CoinPackages.jsx, not here. Local field state here only mirrors what
 * the user edits in this panel before saving; it resets whenever a
 * different package is opened.
 */
function PackageEditModal({ pkg, onClose }) {
  const [name, setName] = useState(pkg?.name || "");
  const [baseCoins, setBaseCoins] = useState(pkg?.baseCoins ?? "");
  const [bonusCoins, setBonusCoins] = useState(pkg?.bonusCoins ?? "");
  const [price, setPrice] = useState(pkg?.price ?? "");
  const [bestSeller, setBestSeller] = useState(pkg?.bestSeller ?? false);
  const [featured, setFeatured] = useState(pkg?.featured ?? false);
  const [status, setStatus] = useState(pkg?.status || "Active");

  // Reset local field state whenever a different package is opened.
  const [lastPkgId, setLastPkgId] = useState(pkg?.id);
  if (pkg && pkg.id !== lastPkgId) {
    setLastPkgId(pkg.id);
    setName(pkg.name || "");
    setBaseCoins(pkg.baseCoins ?? "");
    setBonusCoins(pkg.bonusCoins ?? "");
    setPrice(pkg.price ?? "");
    setBestSeller(pkg.bestSeller ?? false);
    setFeatured(pkg.featured ?? false);
    setStatus(pkg.status || "Active");
  }

  if (!pkg) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-white shadow-xl">
        {/* Header — fixed top bar, does not scroll with content */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 className="text-base font-semibold text-gray-800">Edit Package</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Banner */}
          <div className="relative h-28 overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 via-indigo-900 to-violet-800">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(168,85,247,0.5),transparent_60%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,rgba(56,189,248,0.35),transparent_55%)]" />
            <span className="absolute bottom-2 left-3 rounded bg-black/40 px-2 py-1 text-[10px] font-medium text-white">
              PACKAGE ID: {pkg.id}
            </span>
          </div>

          {/* Package name */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500">Package Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* Coins */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500">Base Coins</label>
              <input
                value={baseCoins}
                onChange={(e) => setBaseCoins(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500">Bonus Coins</label>
              <input
                value={bonusCoins}
                onChange={(e) => setBonusCoins(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          {/* Price */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500">Price (₹)</label>
            <input
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* Toggles */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Best Seller Badge</p>
                <p className="text-xs text-gray-400">Shown alongside listed badge on app</p>
              </div>
              <button
                type="button"
                onClick={() => setBestSeller((v) => !v)}
                className={`flex h-6 w-11 flex-shrink-0 items-center rounded-full p-0.5 transition-colors ${
                  bestSeller ? "bg-indigo-600" : "bg-gray-200"
                }`}
                aria-label="Toggle Best Seller Badge"
              >
                <span
                  className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    bestSeller ? "translate-x-5" : ""
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Featured Promotion</p>
                <p className="text-xs text-gray-400">Display in featured carousel</p>
              </div>
              <button
                type="button"
                onClick={() => setFeatured((v) => !v)}
                className={`flex h-6 w-11 flex-shrink-0 items-center rounded-full p-0.5 transition-colors ${
                  featured ? "bg-indigo-600" : "bg-gray-200"
                }`}
                aria-label="Toggle Featured Promotion"
              >
                <span
                  className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    featured ? "translate-x-5" : ""
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-500">Package Status</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setStatus("Active")}
                className={`rounded-xl border py-2 text-sm font-medium ${
                  status === "Active"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                    : "border-gray-200 bg-white text-gray-400"
                }`}
              >
                Active
              </button>
              <button
                type="button"
                onClick={() => setStatus("Draft")}
                className={`rounded-xl border py-2 text-sm font-medium ${
                  status === "Draft"
                    ? "border-gray-300 bg-gray-100 text-gray-600"
                    : "border-gray-200 bg-white text-gray-400"
                }`}
              >
                Draft
              </button>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex flex-shrink-0 gap-3 border-t border-gray-100 bg-white p-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Discard Changes
          </button>
          <button
            type="button"
            className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Save Package
          </button>
        </div>
      </aside>
    </>
  );
}

export default PackageEditModal;