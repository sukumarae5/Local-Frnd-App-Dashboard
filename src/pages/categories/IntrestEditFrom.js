import React, {
  useEffect,
  useState,
} from "react";

import {
  X,
  Save,
  Loader2,
} from "lucide-react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  interestEditRequest,
  interestEditReset,
} from "../../Features/Interest/InterestAction";


const IntrestEditFrom = ({
  isOpen,
  onClose,
  interest,
  onUpdated,
}) => {

  const dispatch =
    useDispatch();


  const {
    editLoading,
    editSuccess,
    editMessage,
    editError,
  } = useSelector(
    (state) =>
      state.interest
  );


  const [
    formData,
    setFormData,
  ] = useState({

    name: "",

    description: "",

    status: "active",
  });


  const [
    validationError,
    setValidationError,
  ] = useState("");


  // ============================================================
  // PREFILL SELECTED ROW DATA
  // ============================================================

  useEffect(() => {

    if (
      !isOpen ||
      !interest
    ) {

      return;
    }


    setFormData({

      name:
        interest.name ??
        interest.category_name ??
        interest.interest_name ??
        "",


      description:
        interest.description ??
        "",


      status:
        String(
          interest.status ??
          "active"
        ).toLowerCase(),
    });


    setValidationError("");


    dispatch(
      interestEditReset()
    );

  }, [
    dispatch,
    interest,
    isOpen,
  ]);


  // ============================================================
  // SUCCESS
  // ============================================================

  useEffect(() => {

    if (
      !editSuccess
    ) {

      return;
    }


    /*
      Show exact message returned
      from backend.
    */

    window.alert(
      editMessage ||
      "Interest category updated successfully"
    );


    /*
      After user clicks OK:
      reset edit state
    */

    dispatch(
      interestEditReset()
    );


    /*
      Close modal
    */

    onClose?.();


    /*
      Fetch latest table data
    */

    onUpdated?.();

  }, [
    dispatch,
    editMessage,
    editSuccess,
    onClose,
    onUpdated,
  ]);


  // ============================================================
  // INPUT CHANGE
  // ============================================================

  const handleChange = (
    event
  ) => {

    const {
      name,
      value,
    } = event.target;


    setFormData(
      (
        previous
      ) => ({

        ...previous,

        [name]:
          value,
      })
    );


    if (
      validationError
    ) {

      setValidationError("");
    }
  };


  // ============================================================
  // SAVE EDIT
  // ============================================================

const handleSubmit = (
  event
) => {

  event.preventDefault();

  const publicId =
    interest?.publicId ??
    interest?.public_id ??
    interest?.publicID;

  if (
    !publicId
  ) {

    setValidationError(
      "Interest category publicId is missing."
    );

    return;
  }

  if (
    !formData.name.trim()
  ) {

    setValidationError(
      "Category name is required."
    );

    return;
  }

  if (
    !formData.description.trim()
  ) {

    setValidationError(
      "Description is required."
    );

    return;
  }

  const payload = {

    name:
      formData.name.trim(),

    description:
      formData.description.trim(),

    status:
      formData.status,
  };

  console.log(
    "EDIT PUBLIC ID:",
    publicId
  );

  console.log(
    "EDIT PAYLOAD:",
    payload
  );

  dispatch(
    interestEditRequest(
      publicId,
      payload
    )
  );
};


  // ============================================================
  // CLOSE
  // ============================================================

  const handleClose = () => {

    if (
      editLoading
    ) {

      return;
    }


    dispatch(
      interestEditReset()
    );


    onClose?.();
  };


  if (
    !isOpen
  ) {

    return null;
  }


  return (

    <div
      className="
        fixed
        inset-0
        z-[9999]
        flex
        items-center
        justify-center
        bg-black/40
        p-4
      "
    >

      <div
        className="
          w-full
          max-w-lg
          overflow-hidden
          rounded-2xl
          bg-white
          shadow-2xl
        "
      >

        {/* ========================= */}
        {/* HEADER */}
        {/* ========================= */}

        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-gray-100
            px-6
            py-4
          "
        >

          <div>

            <h2
              className="
                text-lg
                font-semibold
                text-gray-900
              "
            >
              Edit Interest Category
            </h2>


            <p
              className="
                mt-0.5
                text-xs
                text-gray-400
              "
            >
              Update category information
            </p>

          </div>


          <button
            type="button"

            onClick={
              handleClose
            }

            disabled={
              editLoading
            }

            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-lg
              text-gray-400
              transition
              hover:bg-gray-100
              hover:text-gray-600
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >

            <X
              className="
                h-5
                w-5
              "
            />

          </button>

        </div>


        {/* ========================= */}
        {/* FORM */}
        {/* ========================= */}

        <form
          onSubmit={
            handleSubmit
          }

          className="
            p-6
          "
        >

          {/* CATEGORY NAME */}

          <div>

            <label
              className="
                mb-1.5
                block
                text-sm
                font-medium
                text-gray-700
              "
            >
              Category Name
            </label>


            <input
              type="text"

              name="name"

              value={
                formData.name
              }

              onChange={
                handleChange
              }

              placeholder="Enter category name"

              className="
                w-full
                rounded-xl
                border
                border-gray-200
                px-3.5
                py-2.5
                text-sm
                text-gray-800
                outline-none
                transition
                placeholder:text-gray-400
                focus:border-indigo-500
                focus:ring-2
                focus:ring-indigo-100
              "
            />

          </div>


          {/* DESCRIPTION */}

          <div
            className="
              mt-4
            "
          >

            <label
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
              name="description"

              value={
                formData.description
              }

              onChange={
                handleChange
              }

              rows={4}

              placeholder="Enter description"

              className="
                w-full
                resize-none
                rounded-xl
                border
                border-gray-200
                px-3.5
                py-2.5
                text-sm
                text-gray-800
                outline-none
                transition
                placeholder:text-gray-400
                focus:border-indigo-500
                focus:ring-2
                focus:ring-indigo-100
              "
            />

          </div>


          {/* STATUS */}

          <div
            className="
              mt-4
            "
          >

            <label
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
              name="status"

              value={
                formData.status
              }

              onChange={
                handleChange
              }

              className="
                w-full
                rounded-xl
                border
                border-gray-200
                bg-white
                px-3.5
                py-2.5
                text-sm
                text-gray-800
                outline-none
                transition
                focus:border-indigo-500
                focus:ring-2
                focus:ring-indigo-100
              "
            >

              <option
                value="active"
              >
                Active
              </option>


              <option
                value="inactive"
              >
                Inactive
              </option>

            </select>

          </div>


          {/* VALIDATION ERROR */}

          {
            validationError &&
            (

              <div
                className="
                  mt-4
                  rounded-lg
                  bg-red-50
                  px-3
                  py-2
                  text-sm
                  text-red-600
                "
              >
                {
                  validationError
                }
              </div>

            )
          }


          {/* BACKEND ERROR */}

          {
            editError &&
            (

              <div
                className="
                  mt-4
                  rounded-lg
                  bg-red-50
                  px-3
                  py-2
                  text-sm
                  text-red-600
                "
              >
                {
                  editError
                }
              </div>

            )
          }


          {/* ========================= */}
          {/* FOOTER */}
          {/* ========================= */}

          <div
            className="
              mt-6
              flex
              justify-end
              gap-3
              border-t
              border-gray-100
              pt-4
            "
          >

            <button
              type="button"

              onClick={
                handleClose
              }

              disabled={
                editLoading
              }

              className="
                rounded-xl
                border
                border-gray-200
                bg-white
                px-4
                py-2.5
                text-sm
                font-medium
                text-gray-600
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

              disabled={
                editLoading
              }

              className="
                flex
                min-w-[130px]
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-indigo-600
                px-4
                py-2.5
                text-sm
                font-medium
                text-white
                transition
                hover:bg-indigo-700
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >

              {
                editLoading
                  ? (
                    <>

                      <Loader2
                        className="
                          h-4
                          w-4
                          animate-spin
                        "
                      />

                      Saving...

                    </>
                  )
                  : (
                    <>

                      <Save
                        className="
                          h-4
                          w-4
                        "
                      />

                      Save Changes

                    </>
                  )
              }

            </button>

          </div>

        </form>

      </div>

    </div>
  );
};


export default IntrestEditFrom;