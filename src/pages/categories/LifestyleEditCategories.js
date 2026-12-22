import React, {
  useEffect,
  useState,
} from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  lifestyleCategoriesEditRequest,
  lifestyleCategoriesEditReset,
} from "../../Features/Lifestyle.categories/LifestyleCategoriesAction";


const LifestyleEditCategories = ({
  isOpen,
  onClose,
  category,
}) => {

  const dispatch =
    useDispatch();


  // =========================================================
  // REDUX STATE
  // =========================================================

  const reduxState =
    useSelector(
      (state) =>
        state.lifestyleCategories
    );


  const {
    editLoading = false,
    editSuccess = false,
    editMessage = null,
    editError = null,
  } = reduxState || {};


  // =========================================================
  // LOCAL STATE
  // =========================================================

  const [
    status,
    setStatus,
  ] = useState("active");


  // =========================================================
  // LOAD SELECTED CATEGORY
  // =========================================================

  useEffect(() => {

    if (!category) {
      return;
    }


    setStatus(
      category?.status ||
        "active"
    );

  }, [category]);


  // =========================================================
  // SUCCESS
  // =========================================================

  useEffect(() => {

    if (
      !editSuccess ||
      !editMessage
    ) {
      return;
    }


    // Backend message
    window.alert(
      editMessage
    );


    // Reset redux state
    dispatch(
      lifestyleCategoriesEditReset()
    );


    // Close edit modal
    onClose();

  }, [
    editSuccess,
    editMessage,
    dispatch,
    onClose,
  ]);


  // =========================================================
  // CLOSE
  // =========================================================

  const handleClose = () => {

    if (editLoading) {
      return;
    }


    dispatch(
      lifestyleCategoriesEditReset()
    );


    onClose();
  };


  // =========================================================
  // SUBMIT
  // =========================================================

  const handleSubmit = (e) => {

    e.preventDefault();


    if (!category?.publicId) {

      window.alert(
        "Lifestyle category publicId is missing"
      );

      return;
    }


    const body = {
      status: status,
    };


    console.log(
      "SELECTED CATEGORY:",
      category
    );


    console.log(
      "PUBLIC ID:",
      category.publicId
    );


    console.log(
      "UPDATE BODY:",
      body
    );


    dispatch(
      lifestyleCategoriesEditRequest(
        category.publicId,
        body
      )
    );
  };


  // =========================================================
  // NOT OPEN
  // =========================================================

  if (!isOpen) {
    return null;
  }


  // =========================================================
  // UI
  // =========================================================

  return (

    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">

      <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl">


        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">

          <div>

            <h2 className="text-lg font-semibold text-gray-900">
              Edit Lifestyle Category
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Update lifestyle category status
            </p>

          </div>


          <button
            type="button"
            onClick={handleClose}
            disabled={editLoading}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            ×
          </button>

        </div>


        {/* =====================================================
            FORM
        ===================================================== */}

        <form
          onSubmit={handleSubmit}
          className="p-5"
        >


          {/* CATEGORY NAME */}

          <div className="mb-4">

            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Category Name
            </label>


            <input
              type="text"
              value={
                category?.name ||
                ""
              }
              disabled
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500 outline-none"
            />

          </div>


          {/* CODE */}

          <div className="mb-4">

            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Code
            </label>


            <input
              type="text"
              value={
                category?.displayCode ||
                ""
              }
              disabled
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500 outline-none"
            />

          </div>


          {/* PUBLIC ID */}

          <div className="mb-4">

            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Public ID
            </label>


            <input
              type="text"
              value={
                category?.publicId ||
                ""
              }
              disabled
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500 outline-none"
            />

          </div>


          {/* STATUS */}

          <div className="mb-5">

            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Status
            </label>


            <select
              value={status}
              onChange={(e) =>
                setStatus(
                  e.target.value
                )
              }
              disabled={editLoading}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
            >

              <option value="active">
                Active
              </option>

              <option value="inactive">
                Inactive
              </option>

            </select>

          </div>


          {/* =====================================================
              ERROR
          ===================================================== */}

          {editError && (

            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5">

              <p className="text-sm text-red-600">

                {typeof editError ===
                "string"
                  ? editError
                  : "Failed to update lifestyle category"}

              </p>

            </div>

          )}


          {/* =====================================================
              BUTTONS
          ===================================================== */}

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">


            <button
              type="button"
              onClick={handleClose}
              disabled={editLoading}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>


            <button
              type="submit"
              disabled={
                editLoading ||
                !category?.publicId
              }
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >

              {editLoading
                ? "Saving..."
                : "Save Changes"}

            </button>

          </div>

        </form>

      </div>

    </div>

  );
};


export default LifestyleEditCategories;