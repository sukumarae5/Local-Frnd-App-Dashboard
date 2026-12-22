import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { lifestyleAddRequest } from "../../Features/LifeStyle/LifestyleAction";

const LifestyleAddfrom = ({ onClose }) => {
  const dispatch = useDispatch();

  /* =========================================================
     CATEGORY REDUX DATA
  ========================================================= */

  const categoryState = useSelector(
    (state) => state.lifestyleCategories || {}
  );

  const {
    lifestyleCategories = [],
    loading: categoryLoading = false,
    error: categoryError = null,
  } = categoryState;

  console.log("CATEGORY ITEMS:", lifestyleCategories);

  /* =========================================================
     FORM STATE
  ========================================================= */

  const [formData, setFormData] = useState({
    categoryPublicId: "",
    name: "",
    sortOrder: 1,
    status: "active",
  });

  /* =========================================================
     GET CATEGORY PUBLIC ID
  ========================================================= */

  const getCategoryPublicId = (category) => {
    return (
      category?.categoryPublicId ||
      category?.publicId ||
      category?.public_id ||
      category?.category_public_id ||
      category?.uuid ||
      ""
    );
  };

  /* =========================================================
     FILTER ONLY ACTIVE CATEGORIES
  ========================================================= */

  const activeCategories = Array.isArray(lifestyleCategories)
    ? lifestyleCategories.filter((category) => {
        const status = String(category?.status || "")
          .trim()
          .toLowerCase();

        return status === "active";
      })
    : [];

  console.log("ACTIVE CATEGORIES:", activeCategories);

  /* =========================================================
     HANDLE INPUT CHANGE
  ========================================================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "sortOrder" ? Number(value) : value,
    }));
  };

  /* =========================================================
     HANDLE SUBMIT
  ========================================================= */

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.categoryPublicId) {
      return;
    }

    if (!formData.name.trim()) {
      return;
    }

    const body = {
      categoryPublicId: formData.categoryPublicId,
      name: formData.name.trim(),
      sortOrder: Number(formData.sortOrder),
      status: formData.status,
    };

    console.log("ADD LIFESTYLE BODY:", body);

    dispatch(lifestyleAddRequest(body));
  };

  /* =========================================================
     UI
  ========================================================= */

  return (
    <form onSubmit={handleSubmit} className="p-6">
      {/* HEADER */}

      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Add Lifestyle
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Create a new lifestyle.
        </p>
      </div>

      <div className="space-y-5">
        {/* =====================================================
            CATEGORY
        ===================================================== */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Category
          </label>

          <select
            name="categoryPublicId"
            value={formData.categoryPublicId}
            onChange={handleChange}
            required
            disabled={categoryLoading}
            className="
              w-full
              rounded-lg
              border
              border-gray-300
              bg-white
              px-3
              py-2.5
              text-sm
              text-gray-700
              outline-none
              transition
              focus:border-blue-500
              focus:ring-1
              focus:ring-blue-500
              disabled:cursor-not-allowed
              disabled:bg-gray-100
            "
          >
            <option value="">
              {categoryLoading
                ? "Loading categories..."
                : "Select Category"}
            </option>

            {activeCategories.map((category, index) => {
              const publicId = getCategoryPublicId(category);

              return (
                <option
                  key={publicId || index}
                  value={publicId}
                >
                  {category?.name || "Unnamed Category"}
                </option>
              );
            })}
          </select>

          {/* NO ACTIVE CATEGORY MESSAGE */}

          {!categoryLoading &&
            !categoryError &&
            activeCategories.length === 0 && (
              <p className="mt-1 text-xs text-gray-500">
                No active categories available.
              </p>
            )}

          {/* CATEGORY ERROR */}

          {categoryError && (
            <p className="mt-1 text-xs text-red-500">
              {String(categoryError)}
            </p>
          )}
        </div>

        {/* =====================================================
            LIFESTYLE NAME
        ===================================================== */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Lifestyle Name
          </label>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Example: Interested"
            required
            className="
              w-full
              rounded-lg
              border
              border-gray-300
              px-3
              py-2.5
              text-sm
              text-gray-700
              outline-none
              transition
              placeholder:text-gray-400
              focus:border-blue-500
              focus:ring-1
              focus:ring-blue-500
            "
          />
        </div>

        {/* =====================================================
            SORT ORDER
        ===================================================== */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Sort Order
          </label>

          <input
            type="number"
            name="sortOrder"
            value={formData.sortOrder}
            onChange={handleChange}
            min="1"
            required
            className="
              w-full
              rounded-lg
              border
              border-gray-300
              px-3
              py-2.5
              text-sm
              text-gray-700
              outline-none
              transition
              focus:border-blue-500
              focus:ring-1
              focus:ring-blue-500
            "
          />
        </div>

        {/* =====================================================
            LIFESTYLE STATUS
        ===================================================== */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Status
          </label>

          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="
              w-full
              rounded-lg
              border
              border-gray-300
              bg-white
              px-3
              py-2.5
              text-sm
              text-gray-700
              outline-none
              transition
              focus:border-blue-500
              focus:ring-1
              focus:ring-blue-500
            "
          >
            <option value="active">
              Active
            </option>

            <option value="inactive">
              Inactive
            </option>
          </select>
        </div>
      </div>

      {/* =====================================================
          BUTTONS
      ===================================================== */}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="
            rounded-lg
            border
            border-gray-300
            px-4
            py-2
            text-sm
            font-medium
            text-gray-700
            transition
            hover:bg-gray-50
          "
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            categoryLoading ||
            !formData.categoryPublicId ||
            !formData.name.trim()
          }
          className="
            rounded-lg
            bg-blue-600
            px-4
            py-2
            text-sm
            font-medium
            text-white
            transition
            hover:bg-blue-700
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          Add Lifestyle
        </button>
      </div>
    </form>
  );
};

export default LifestyleAddfrom;