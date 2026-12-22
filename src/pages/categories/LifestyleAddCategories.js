import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import {
  lifestyleCategoriesAddRequest,
  lifestyleCategoriesAddReset,
} from "../../Features/Lifestyle.categories/LifestyleCategoriesAction";

const LifestyleAddCategories = ({
  isOpen,
  onClose,
}) => {
  const dispatch = useDispatch();

  /* =========================================================
     REDUX STATE
  ========================================================= */

  const {
    addLoading = false,
    addSuccess = false,
    addMessage = null,
    addError = null,
  } = useSelector(
    (state) => state.lifestyleCategories || {}
  );

  /* =========================================================
     FORM STATE
  ========================================================= */

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    selecionType: "single",
    sortOrder: 1,
    status: "active",
  });

  /* =========================================================
     RESET FORM WHEN OPEN
  ========================================================= */

  useEffect(() => {
    if (!isOpen) return;

    setFormData({
      name: "",
      description: "",
      selecionType: "single",
      sortOrder: 1,
      status: "active",
    });

    dispatch(lifestyleCategoriesAddReset());
  }, [isOpen, dispatch]);

  /* =========================================================
     SUCCESS
  ========================================================= */

  useEffect(() => {
    if (!addSuccess) return;

    window.alert(
      addMessage ||
        "Lifestyle category added successfully"
    );

    dispatch(lifestyleCategoriesAddReset());

    onClose();
  }, [
    addSuccess,
    addMessage,
    dispatch,
    onClose,
  ]);

  /* =========================================================
     ERROR
  ========================================================= */

  useEffect(() => {
    if (!addError) return;

    window.alert(addError);

    dispatch(lifestyleCategoriesAddReset());
  }, [addError, dispatch]);

  /* =========================================================
     INPUT CHANGE
  ========================================================= */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === "sortOrder"
          ? Number(value)
          : value,
    }));
  };

  /* =========================================================
     SUBMIT
  ========================================================= */

  const handleSubmit = (event) => {
  event.preventDefault();

  const payload = {
    name: formData.name.trim(),
    description: formData.description.trim(),
    selecionType: formData.selecionType,
    sortOrder: Number(formData.sortOrder),
    status: formData.status,
  };

  console.log("FORM DATA:", payload);

  dispatch(
    lifestyleCategoriesAddRequest(payload)
  );
};

  /* =========================================================
     CLOSE
  ========================================================= */

  const handleClose = () => {
    if (addLoading) return;

    dispatch(lifestyleCategoriesAddReset());

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="
        fixed inset-0 z-[9999]
        flex items-center justify-center
        bg-black/40
        p-4
      "
      onClick={handleClose}
    >
      {/* =====================================================
          MODAL
      ===================================================== */}

      <div
        className="
          flex
          max-h-[90vh]
          w-full
          max-w-[620px]
          flex-col
          overflow-hidden
          rounded-xl
          bg-white
          shadow-2xl
        "
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        {/* ===================================================
            HEADER
        =================================================== */}

        <div
          className="
            flex flex-shrink-0
            items-start justify-between
            border-b border-gray-200
            px-6 py-4
          "
        >
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Add Lifestyle Category
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Create a new lifestyle category
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={addLoading}
            className="
              ml-4
              flex h-9 w-9
              flex-shrink-0
              items-center justify-center
              rounded-lg
              text-gray-400
              transition
              hover:bg-gray-100
              hover:text-gray-700
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* ===================================================
            FORM
        =================================================== */}

        <form
          onSubmit={handleSubmit}
          className="
            flex min-h-0 flex-1 flex-col
          "
        >
          {/* SCROLLABLE FORM BODY */}

          <div
            className="
              flex-1
              overflow-y-auto
              px-6 py-5
            "
          >
            <div className="space-y-4">

              {/* =============================================
                  NAME
              ============================================= */}

              <div>
                <label
                  htmlFor="name"
                  className="
                    mb-1.5
                    block
                    text-sm
                    font-medium
                    text-gray-700
                  "
                >
                  Name
                  <span className="ml-1 text-red-500">
                    *
                  </span>
                </label>

                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter category name"
                  autoComplete="off"
                  className="
                    h-11
                    w-full
                    rounded-lg
                    border border-gray-300
                    bg-white
                    px-3
                    text-sm
                    text-gray-900
                    outline-none
                    transition
                    placeholder:text-gray-400
                    hover:border-gray-400
                    focus:border-blue-500
                    focus:ring-2
                    focus:ring-blue-100
                  "
                />
              </div>

              {/* =============================================
                  DESCRIPTION
              ============================================= */}

              <div>
                <label
                  htmlFor="description"
                  className="
                    mb-1.5
                    block
                    text-sm
                    font-medium
                    text-gray-700
                  "
                >
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter description"
                  rows={3}
                  className="
                    min-h-[90px]
                    w-full
                    resize-none
                    rounded-lg
                    border border-gray-300
                    bg-white
                    px-3 py-2.5
                    text-sm
                    text-gray-900
                    outline-none
                    transition
                    placeholder:text-gray-400
                    hover:border-gray-400
                    focus:border-blue-500
                    focus:ring-2
                    focus:ring-blue-100
                  "
                />
              </div>

              {/* =============================================
                  SELECTION TYPE + SORT ORDER
              ============================================= */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                {/* SELECTION TYPE */}

                <div>
                  <label
                    htmlFor="selecionType"
                    className="
                      mb-1.5
                      block
                      text-sm
                      font-medium
                      text-gray-700
                    "
                  >
                    Selection Type
                  </label>

                  <select
                    id="selecionType"
                    name="selecionType"
                    value={formData.selecionType}
                    onChange={handleChange}
                    className="
                      h-11
                      w-full
                      rounded-lg
                      border border-gray-300
                      bg-white
                      px-3
                      text-sm
                      text-gray-900
                      outline-none
                      transition
                      hover:border-gray-400
                      focus:border-blue-500
                      focus:ring-2
                      focus:ring-blue-100
                    "
                  >
                    <option value="single">
                      Single
                    </option>

                    <option value="multiple">
                      Multiple
                    </option>
                  </select>
                </div>

                {/* SORT ORDER */}

                <div>
                  <label
                    htmlFor="sortOrder"
                    className="
                      mb-1.5
                      block
                      text-sm
                      font-medium
                      text-gray-700
                    "
                  >
                    Sort Order
                  </label>

                  <input
                    id="sortOrder"
                    type="number"
                    name="sortOrder"
                    min="1"
                    value={formData.sortOrder}
                    onChange={handleChange}
                    className="
                      h-11
                      w-full
                      rounded-lg
                      border border-gray-300
                      bg-white
                      px-3
                      text-sm
                      text-gray-900
                      outline-none
                      transition
                      hover:border-gray-400
                      focus:border-blue-500
                      focus:ring-2
                      focus:ring-blue-100
                    "
                  />
                </div>

              </div>

              {/* =============================================
                  STATUS
              ============================================= */}

              <div>
                <label
                  htmlFor="status"
                  className="
                    mb-1.5
                    block
                    text-sm
                    font-medium
                    text-gray-700
                  "
                >
                  Status
                </label>

                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="
                    h-11
                    w-full
                    rounded-lg
                    border border-gray-300
                    bg-white
                    px-3
                    text-sm
                    text-gray-900
                    outline-none
                    transition
                    hover:border-gray-400
                    focus:border-blue-500
                    focus:ring-2
                    focus:ring-blue-100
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
          </div>

          {/* =================================================
              FOOTER
          ================================================= */}

          <div
            className="
              flex flex-shrink-0
              items-center justify-end
              gap-3
              border-t border-gray-200
              bg-white
              px-6 py-4
            "
          >
            <button
              type="button"
              onClick={handleClose}
              disabled={addLoading}
              className="
                h-10
                rounded-lg
                border border-gray-300
                bg-white
                px-5
                text-sm
                font-medium
                text-gray-700
                transition
                hover:bg-gray-50
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={addLoading}
              className="
                flex h-10
                min-w-[110px]
                items-center justify-center
                rounded-lg
                bg-blue-600
                px-5
                text-sm
                font-medium
                text-white
                transition
                hover:bg-blue-700
                focus:outline-none
                focus:ring-2
                focus:ring-blue-300
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {addLoading
                ? "Saving..."
                : "Save"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default LifestyleAddCategories;