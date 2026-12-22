import {
  useEffect,
  useState,
} from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  X,
  Save,
  Loader2,
} from "lucide-react";

import {
  interestAddRequest,
  interestAddReset,
} from "../../Features/Interest/InterestAction";


const INITIAL_FORM = {
  name: "",
  description: "",
  status: "active",
};


const InterestAddFrom = ({
  isOpen,
  onClose,
}) => {

  const dispatch =
    useDispatch();


  const {
    addLoading,
    addSuccess,
    addMessage,
    addError,
  } = useSelector(
    (state) =>
      state.interest
  );


  const [
    formData,
    setFormData,
  ] = useState(
    INITIAL_FORM
  );


  const [
    validationErrors,
    setValidationErrors,
  ] = useState({});


  // ============================================================
  // RESET WHEN OPENING
  // ============================================================

  useEffect(() => {

    if (!isOpen) {
      return;
    }


    setFormData(
      INITIAL_FORM
    );


    setValidationErrors(
      {}
    );


    dispatch(
      interestAddReset()
    );

  }, [
    isOpen,
    dispatch,
  ]);


  // ============================================================
  // ADD SUCCESS
  // ============================================================

  useEffect(() => {

    if (
      !addSuccess ||
      !addMessage
    ) {

      return;
    }


    // Backend success message

    window.alert(
      addMessage
    );


    // Reset local form

    setFormData(
      INITIAL_FORM
    );


    setValidationErrors(
      {}
    );


    // Reset Redux add state

    dispatch(
      interestAddReset()
    );


    // Close modal AFTER alert OK

    onClose();

  }, [
    addSuccess,
    addMessage,
    dispatch,
    onClose,
  ]);


  // ============================================================
  // CHANGE
  // ============================================================

  const handleChange = (
    event
  ) => {

    const {
      name,
      value,
    } = event.target;


    setFormData(
      (previous) => ({
        ...previous,

        [name]:
          value,
      })
    );


    if (
      validationErrors[name]
    ) {

      setValidationErrors(
        (previous) => ({
          ...previous,

          [name]:
            "",
        })
      );
    }
  };


  // ============================================================
  // VALIDATION
  // ============================================================

  const validateForm = () => {

    const errors = {};


    if (
      !formData.name.trim()
    ) {

      errors.name =
        "Category name is required";
    }


    if (
      !formData.description.trim()
    ) {

      errors.description =
        "Description is required";
    }


    if (
      !formData.status
    ) {

      errors.status =
        "Status is required";
    }


    setValidationErrors(
      errors
    );


    return (
      Object.keys(
        errors
      ).length === 0
    );
  };


  // ============================================================
  // SUBMIT
  // ============================================================

  const handleSubmit = (
    event
  ) => {

    event.preventDefault();


    if (
      !validateForm()
    ) {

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
      "Interest Add Payload:",
      payload
    );


    dispatch(
      interestAddRequest(
        payload
      )
    );
  };


  // ============================================================
  // CLOSE
  // ============================================================

  const handleClose = () => {

    if (addLoading) {
      return;
    }


    setFormData(
      INITIAL_FORM
    );


    setValidationErrors(
      {}
    );


    dispatch(
      interestAddReset()
    );


    onClose();
  };


  if (!isOpen) {

    return null;
  }


  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 px-4 backdrop-blur-[1px]"
      onMouseDown={
        handleClose
      }
    >

      <div
        className="w-full max-w-[520px] overflow-hidden rounded-2xl bg-white shadow-2xl"
        onMouseDown={(
          event
        ) =>
          event.stopPropagation()
        }
      >

        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">

          <div>

            <h2 className="text-lg font-semibold text-gray-900">
              Add Interest Category
            </h2>


            <p className="mt-1 text-sm text-gray-500">
              Create a new interest category for users.
            </p>

          </div>


          <button
            type="button"
            onClick={
              handleClose
            }
            disabled={
              addLoading
            }
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
          >

            <X className="h-5 w-5" />

          </button>

        </div>


        {/* FORM */}

        <form
          onSubmit={
            handleSubmit
          }
        >

          <div className="space-y-5 px-6 py-5">


            {/* NAME */}

            <div>

              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Category Name

                <span className="ml-1 text-rose-500">
                  *
                </span>
              </label>


              <input
                id="name"
                name="name"
                type="text"
                value={
                  formData.name
                }
                onChange={
                  handleChange
                }
                disabled={
                  addLoading
                }
                placeholder="Example: Reading"
                className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 ${
                  validationErrors.name
                    ? "border-rose-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-50"
                    : "border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                }`}
              />


              {validationErrors.name && (

                <p className="mt-1.5 text-xs font-medium text-rose-500">
                  {
                    validationErrors.name
                  }
                </p>

              )}

            </div>


            {/* DESCRIPTION */}

            <div>

              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Description

                <span className="ml-1 text-rose-500">
                  *
                </span>
              </label>


              <textarea
                id="description"
                name="description"
                rows={4}
                value={
                  formData.description
                }
                onChange={
                  handleChange
                }
                disabled={
                  addLoading
                }
                placeholder="Enter category description..."
                className={`w-full resize-none rounded-xl border bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 ${
                  validationErrors.description
                    ? "border-rose-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-50"
                    : "border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                }`}
              />


              {validationErrors.description && (

                <p className="mt-1.5 text-xs font-medium text-rose-500">
                  {
                    validationErrors.description
                  }
                </p>

              )}

            </div>


            {/* STATUS */}

            <div>

              <label
                htmlFor="status"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Status
              </label>


              <select
                id="status"
                name="status"
                value={
                  formData.status
                }
                onChange={
                  handleChange
                }
                disabled={
                  addLoading
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              >

                <option value="active">
                  Active
                </option>

                <option value="inactive">
                  Inactive
                </option>

              </select>

            </div>


            {/* BACKEND ERROR */}

            {addError && (

              <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3">

                <p className="text-sm font-medium text-rose-600">
                  {addError}
                </p>

              </div>

            )}

          </div>


          {/* FOOTER */}

          <div className="flex items-center justify-end gap-3 border-t border-gray-100 bg-gray-50/60 px-6 py-4">

            <button
              type="button"
              onClick={
                handleClose
              }
              disabled={
                addLoading
              }
              className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>


            <button
              type="submit"
              disabled={
                addLoading
              }
              className="flex min-w-[135px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >

              {addLoading ? (
                <>

                  <Loader2 className="h-4 w-4 animate-spin" />

                  Saving...

                </>
              ) : (
                <>

                  <Save className="h-4 w-4" />

                  Save Category

                </>
              )}

            </button>

          </div>

        </form>

      </div>

    </div>
  );
};


export default InterestAddFrom;