import React, { useEffect, useState } from "react";
import { X, Upload, Image as ImageIcon } from "lucide-react";

const EditOffers = ({
  offer,
  onClose,
  onSubmit,
  loading = false,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    discountValue: "",
    endAt: "",
    banner: null,
  });

  const [bannerPreview, setBannerPreview] = useState("");

  // =========================================================
  // FORMAT DATE FOR datetime-local
  // =========================================================

  const formatDateForInput = (value) => {
    if (!value) {
      return "";
    }

    try {
      const date = new Date(value);

      if (Number.isNaN(date.getTime())) {
        return String(value).substring(0, 16);
      }

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");

      return `${year}-${month}-${day}T${hours}:${minutes}`;
    } catch (error) {
      return String(value).substring(0, 16);
    }
  };

  // =========================================================
  // LOAD SELECTED OFFER
  // =========================================================

  useEffect(() => {
    if (!offer) {
      return;
    }

    const originalData = offer?.originalData || {};

    const name =
      offer?.name ??
      originalData?.name ??
      originalData?.offerName ??
      originalData?.offer_name ??
      "";

    const discountValue =
      offer?.discountValue ??
      originalData?.discountValue ??
      originalData?.discount_value ??
      originalData?.discount ??
      "";

    const endAt =
      offer?.endAt ??
      originalData?.endAt ??
      originalData?.end_at ??
      "";

    const banner =
      offer?.bannerImage ??
      originalData?.banner ??
      originalData?.bannerUrl ??
      originalData?.banner_url ??
      originalData?.bannerImage ??
      originalData?.banner_image ??
      originalData?.image ??
      originalData?.imageUrl ??
      originalData?.image_url ??
      "";

    setFormData({
      name,
      discountValue,
      endAt: formatDateForInput(endAt),
      banner: null,
    });

    setBannerPreview(banner || "");
  }, [offer]);

  // =========================================================
  // CLEAN IMAGE OBJECT URL
  // =========================================================

  useEffect(() => {
    return () => {
      if (bannerPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(bannerPreview);
      }
    };
  }, [bannerPreview]);

  // =========================================================
  // INPUT CHANGE
  // =========================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================================
  // BANNER CHANGE
  // =========================================================

  const handleBannerChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file");
      return;
    }

    if (bannerPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(bannerPreview);
    }

    setFormData((previous) => ({
      ...previous,
      banner: file,
    }));

    const previewUrl = URL.createObjectURL(file);

    setBannerPreview(previewUrl);
  };

  // =========================================================
  // SUBMIT
  // =========================================================

  const handleSubmit = (event) => {
    event.preventDefault();

    if (loading) {
      return;
    }

    if (!formData.name.trim()) {
      alert("Please enter offer name");
      return;
    }

    if (
      formData.discountValue === "" ||
      formData.discountValue === null ||
      formData.discountValue === undefined
    ) {
      alert("Please enter discount value");
      return;
    }

    if (!formData.endAt) {
      alert("Please select end date");
      return;
    }

    const payload = new FormData();

    payload.append("name", formData.name.trim());

    payload.append(
      "discountValue",
      String(formData.discountValue)
    );

    const endDate = new Date(formData.endAt);

    if (!Number.isNaN(endDate.getTime())) {
      payload.append("endAt", endDate.toISOString());
    } else {
      payload.append("endAt", formData.endAt);
    }

    if (formData.banner instanceof File) {
      payload.append("banner", formData.banner);
    }

    if (typeof onSubmit === "function") {
      onSubmit(payload);
    }
  };

  // =========================================================
  // CLOSE
  // =========================================================

  const handleClose = () => {
    if (loading) {
      return;
    }

    if (typeof onClose === "function") {
      onClose();
    }
  };

  if (!offer) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-[520px] overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Edit Offer
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Update recharge offer details
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="max-h-[80vh] overflow-y-auto p-6"
        >
          <div className="space-y-5">

            {/* OFFER NAME */}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Offer Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={loading}
                placeholder="Enter offer name"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
              />
            </div>

            {/* DISCOUNT */}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Discount Value
              </label>

              <input
                type="number"
                name="discountValue"
                value={formData.discountValue}
                onChange={handleChange}
                disabled={loading}
                min="0"
                step="any"
                placeholder="Enter discount value"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
              />
            </div>

            {/* END DATE */}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                End Date
              </label>

              <input
                type="datetime-local"
                name="endAt"
                value={formData.endAt}
                onChange={handleChange}
                disabled={loading}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
              />
            </div>

            {/* BANNER */}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Banner
              </label>

              {bannerPreview ? (
                <div className="mb-3 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                  <img
                    src={bannerPreview}
                    alt="Offer banner"
                    className="h-36 w-full object-cover"
                  />
                </div>
              ) : (
                <div className="mb-3 flex h-32 w-full items-center justify-center rounded-xl border border-slate-100 bg-slate-50">
                  <ImageIcon
                    size={30}
                    className="text-slate-300"
                  />
                </div>
              )}

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50">
                <Upload size={17} />

                <span>
                  {formData.banner
                    ? formData.banner.name
                    : "Choose new banner"}
                </span>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerChange}
                  disabled={loading}
                  className="hidden"
                />
              </label>

              <p className="mt-1.5 text-xs text-slate-400">
                Leave unchanged if you do not want to replace the banner.
              </p>
            </div>
          </div>

          {/* FOOTER */}

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="min-w-[130px] rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Updating..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditOffers;