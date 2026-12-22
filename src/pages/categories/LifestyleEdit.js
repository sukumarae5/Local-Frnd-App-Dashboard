import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  lifestyleFetchRequest,
  lifestyleUpdateRequest,
  lifestyleUpdateReset,
} from "../../Features/LifeStyle/LifestyleAction";

const LifestyleEdit = ({
  lifestyle,
  onClose,
}) => {
  const dispatch = useDispatch();

  const {
    updateLoading,
    updateSuccess,
    updateError,
    updateMessage,
  } = useSelector(
    (state) => state.lifestyle || {}
  );

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    sortOrder: "",
    status: "active",
  });

  // =========================================================
  // LOAD SELECTED LIFESTYLE DATA
  // =========================================================

  useEffect(() => {
    if (!lifestyle) return;

    setFormData({
      name: lifestyle?.name || "",
      description: lifestyle?.description || "",
      sortOrder: lifestyle?.sortOrder ?? "",
      status: lifestyle?.status || "active",
    });
  }, [lifestyle]);

  // =========================================================
  // UPDATE SUCCESS
  // Backend message -> alert -> OK -> refresh -> close
  // =========================================================

  useEffect(() => {
    if (!updateSuccess) return;

    alert(
      updateMessage ||
        "Lifestyle updated successfully"
    );

    dispatch(lifestyleFetchRequest());

    dispatch(lifestyleUpdateReset());

    onClose();
  }, [
    updateSuccess,
    updateMessage,
    dispatch,
    onClose,
  ]);

  // =========================================================
  // CLEAN REDUX UPDATE STATE
  // =========================================================

  useEffect(() => {
    return () => {
      dispatch(lifestyleUpdateReset());
    };
  }, [dispatch]);

  // =========================================================
  // INPUT CHANGE
  // =========================================================

  const handleChange = (event) => {
    const {
      name,
      value,
    } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================================
  // SUBMIT
  // =========================================================

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!lifestyle?.publicId) {
      alert("Lifestyle Public ID is missing.");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      sortOrder: Number(formData.sortOrder),
      status: formData.status,
    };

    console.log("EDIT PUBLIC ID:", lifestyle.publicId);
    console.log("EDIT BODY:", payload);

    dispatch(
      lifestyleUpdateRequest(
        lifestyle.publicId,
        payload
      )
    );
  };

  return (
    <div className="p-6">
      {/* HEADER */}

      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Edit Lifestyle
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Update lifestyle information.
        </p>
      </div>

      {/* PUBLIC ID */}

      <div className="mb-5 rounded-lg bg-gray-50 p-3">
        <p className="text-xs font-medium text-gray-500">
          Public ID
        </p>

        <p className="mt-1 break-all text-sm text-gray-700">
          {lifestyle?.publicId || "-"}
        </p>
      </div>

      {/* ERROR */}

      {updateError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {typeof updateError === "string"
            ? updateError
            : JSON.stringify(updateError)}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {/* NAME */}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Name
          </label>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="Enter lifestyle name"
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* DESCRIPTION */}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Description
          </label>

          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            placeholder="Enter description"
            className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* SORT ORDER */}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Sort Order
          </label>

          <input
            type="number"
            name="sortOrder"
            value={formData.sortOrder}
            onChange={handleChange}
            required
            min="0"
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* STATUS */}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Status
          </label>

          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="active">
              Active
            </option>

            <option value="inactive">
              Inactive
            </option>
          </select>
        </div>

        {/* BUTTONS */}

        <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
          <button
            type="button"
            onClick={onClose}
            disabled={updateLoading}
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={updateLoading}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updateLoading
              ? "Updating..."
              : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LifestyleEdit;