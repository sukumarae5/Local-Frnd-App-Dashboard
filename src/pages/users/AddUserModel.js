import React, {
  useEffect,
  useState,
} from "react";

import {
  X,
  UserPlus,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Languages,
  Loader2,
  FileText,
} from "lucide-react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  usersAddRequest,
  usersAddReset,
} from "../../Features/Users/UsersAction";

/* ========================================================= */
/* INITIAL FORM                                              */
/* ========================================================= */

const initialFormData = {
  fullName: "",
  email: "",
  gender: "male",
  dateOfBirth: "",
  mobileCountryCode: "+91",
  mobileNumber: "",
  city: "",
  state: "",
  country: "India",
  locality: "",
  bio: "",
  languageIds: [1],
};

/* ========================================================= */
/* ADD USER MODAL                                            */
/* ========================================================= */

const AddUserModel = ({
  isOpen,
  onClose,
}) => {
  const dispatch = useDispatch();

 const {
  addLoading,
  addSuccess,
  addError,
} = useSelector(
  (state) => state.users
);

  const [
    formData,
    setFormData,
  ] = useState(
    initialFormData
  );

  const [
    validationErrors,
    setValidationErrors,
  ] = useState({});

  /* ======================================================= */
  /* RESET FORM WHEN MODAL OPENS                             */
  /* ======================================================= */

  useEffect(() => {
    if (!isOpen) {
      
      return;
    }

    dispatch(
      usersAddReset()
    );

    setFormData(
      initialFormData
    );

    setValidationErrors({});
  }, [
    isOpen,
    dispatch,
  ]);

  /* ======================================================= */
  /* CLOSE MODAL AFTER SUCCESS                               */
  /* ======================================================= */

  useEffect(() => {
    if (!addSuccess) {
      return;
    }

    console.log(
      "ADD USER SUCCESS - CLOSING MODAL"
    );

    setFormData(
      initialFormData
    );

    setValidationErrors({});

    onClose();

    /*
      Do not reset addSuccess immediately here.

      AllUsers can use addSuccess to:
      setPage(1)
      setSearch("")

      It will reset next time modal opens.
    */
  }, [
    addSuccess,
    onClose,
  ]);

  /* ======================================================= */
  /* NORMAL INPUT CHANGE                                     */
  /* ======================================================= */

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
        [name]: value,
      })
    );

    if (
      validationErrors[name]
    ) {
      setValidationErrors(
        (previous) => ({
          ...previous,
          [name]: "",
        })
      );
    }
  };

  /* ======================================================= */
  /* LANGUAGE CHANGE                                         */
  /* ======================================================= */

  const handleLanguageChange = (
    event
  ) => {
    const value =
      event.target.value;

    /*
      Convert language ID to number
      and store inside array.

      Example:
      "1" -> [1]
    */

    if (!value) {
      setFormData(
        (previous) => ({
          ...previous,
          languageIds: [],
        })
      );

      return;
    }

    setFormData(
      (previous) => ({
        ...previous,

        languageIds: [
          Number(value),
        ],
      })
    );

    if (
      validationErrors.languageIds
    ) {
      setValidationErrors(
        (previous) => ({
          ...previous,
          languageIds: "",
        })
      );
    }
  };

  /* ======================================================= */
  /* VALIDATION                                              */
  /* ======================================================= */

  const validateForm = () => {
    const errors = {};

    /* Full name */

    if (
      !formData.fullName.trim()
    ) {
      errors.fullName =
        "Full name is required";
    }

    /* Email */

    if (
      !formData.email.trim()
    ) {
      errors.email =
        "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email
      )
    ) {
      errors.email =
        "Enter a valid email";
    }

    /* Gender */

    if (!formData.gender) {
      errors.gender =
        "Gender is required";
    }

    /* Date of birth */

    if (
      !formData.dateOfBirth
    ) {
      errors.dateOfBirth =
        "Date of birth is required";
    }

    /* Country code */

    if (
      !formData
        .mobileCountryCode
        .trim()
    ) {
      errors.mobileCountryCode =
        "Country code is required";
    }

    /* Mobile */

    if (
      !formData
        .mobileNumber
        .trim()
    ) {
      errors.mobileNumber =
        "Mobile number is required";
    } else if (
      !/^[0-9]{8,15}$/.test(
        formData.mobileNumber
      )
    ) {
      errors.mobileNumber =
        "Enter a valid mobile number";
    }

    /* City */

    if (
      !formData.city.trim()
    ) {
      errors.city =
        "City is required";
    }

    /* State */

    if (
      !formData.state.trim()
    ) {
      errors.state =
        "State is required";
    }

    /* Country */

    if (
      !formData.country.trim()
    ) {
      errors.country =
        "Country is required";
    }

    /* Locality */

    if (
      !formData.locality.trim()
    ) {
      errors.locality =
        "Locality is required";
    }

    /* Bio */

    if (
      !formData.bio.trim()
    ) {
      errors.bio =
        "Bio is required";
    }

    /* Languages */

    if (
      !Array.isArray(
        formData.languageIds
      ) ||
      formData.languageIds.length ===
        0
    ) {
      errors.languageIds =
        "Language is required";
    }

    setValidationErrors(
      errors
    );

    return (
      Object.keys(errors)
        .length === 0
    );
  };

  /* ======================================================= */
  /* SUBMIT FORM                                             */
  /* ======================================================= */

  const handleSubmit = (
    event
  ) => {
    event.preventDefault();

    if (!validateForm()) {
      console.log(
        "FORM VALIDATION FAILED"
      );

      return;
    }

    /*
      EXACT BACKEND PAYLOAD
    */

    const payload = {
      fullName:
        formData.fullName.trim(),

      email:
        formData.email
          .trim()
          .toLowerCase(),

      gender:
        formData.gender
          .trim()
          .toLowerCase(),

      dateOfBirth:
        formData.dateOfBirth,

      mobileCountryCode:
        formData
          .mobileCountryCode
          .trim(),

      mobileNumber:
        formData
          .mobileNumber
          .trim(),

      city:
        formData.city.trim(),

      state:
        formData.state.trim(),

      country:
        formData.country.trim(),

      locality:
        formData.locality.trim(),

      bio:
        formData.bio.trim(),

      languageIds:
        formData.languageIds.map(
          (id) =>
            Number(id)
        ),
    };

    console.log(
      "=================================="
    );

    console.log(
      "FINAL ADD USER PAYLOAD:",
      payload
    );

    console.log(
      "LANGUAGE IDS:",
      payload.languageIds
    );

    console.log(
      "=================================="
    );

    dispatch(
      usersAddRequest(
        payload
      )
    );
  };

  /* ======================================================= */
  /* CLOSE MODAL                                             */
  /* ======================================================= */

  const handleClose = () => {
    if (addLoading) {
      return;
    }

    dispatch(
      usersAddReset()
    );

    setFormData(
      initialFormData
    );

    setValidationErrors({});

    onClose();
  };

  /* ======================================================= */
  /* DON'T RENDER                                            */
  /* ======================================================= */

  if (!isOpen) {
    return null;
  }

  /* ======================================================= */
  /* UI                                                      */
  /* ======================================================= */

  return (
    <div
      className="
        fixed inset-0 z-[9999]
        flex items-center
        justify-center
        bg-black/40
        p-4
        backdrop-blur-[2px]
      "
      onMouseDown={
        handleClose
      }
    >
      <div
        className="
          max-h-[94vh]
          w-full
          max-w-4xl
          overflow-hidden
          rounded-2xl
          bg-white
          shadow-2xl
        "
        onMouseDown={(
          event
        ) =>
          event.stopPropagation()
        }
      >
        {/* =============================================== */}
        {/* HEADER                                          */}
        {/* =============================================== */}

        <div
          className="
            flex items-center
            justify-between
            border-b
            border-gray-100
            px-6 py-4
          "
        >
          <div
            className="
              flex items-center
              gap-3
            "
          >
            <div
              className="
                flex h-10 w-10
                items-center
                justify-center
                rounded-xl
                bg-indigo-50
                text-indigo-600
              "
            >
              <UserPlus
                className="h-5 w-5"
              />
            </div>

            <div>
              <h2
                className="
                  text-lg
                  font-semibold
                  text-gray-800
                "
              >
                Add User
              </h2>

              <p
                className="
                  text-xs
                  text-gray-400
                "
              >
                Create a new user
                account
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={
              handleClose
            }
            disabled={
              addLoading
            }
            className="
              flex h-9 w-9
              items-center
              justify-center
              rounded-xl
              text-gray-400
              transition
              hover:bg-gray-100
              hover:text-gray-700
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <X
              className="h-5 w-5"
            />
          </button>
        </div>

        {/* =============================================== */}
        {/* FORM                                            */}
        {/* =============================================== */}

        <form
          onSubmit={
            handleSubmit
          }
          className="
            max-h-[calc(94vh-75px)]
            overflow-y-auto
          "
        >
          <div
            className="
              space-y-5
              p-6
            "
          >
            {/* =========================================== */}
            {/* BACKEND ERROR                               */}
            {/* =========================================== */}

            {addError && (
              <div
                className="
                  rounded-xl
                  border
                  border-red-200
                  bg-red-50
                  px-4 py-3
                  text-sm
                  text-red-600
                "
              >
                {typeof addError ===
                "string"
                  ? addError
                  : "Failed to add user"}
              </div>
            )}

            {/* =========================================== */}
            {/* FULL NAME + EMAIL                           */}
            {/* =========================================== */}

            <div
              className="
                grid grid-cols-1
                gap-4
                md:grid-cols-2
              "
            >
              <FormInput
                label="Full Name"
                name="fullName"
                value={
                  formData.fullName
                }
                onChange={
                  handleChange
                }
                placeholder="Enter full name"
                icon={User}
                error={
                  validationErrors
                    .fullName
                }
                required
              />

              <FormInput
                label="Email Address"
                name="email"
                type="email"
                value={
                  formData.email
                }
                onChange={
                  handleChange
                }
                placeholder="user@gmail.com"
                icon={Mail}
                error={
                  validationErrors
                    .email
                }
                required
              />
            </div>

            {/* =========================================== */}
            {/* GENDER + DOB                                */}
            {/* =========================================== */}

            <div
              className="
                grid grid-cols-1
                gap-4
                md:grid-cols-2
              "
            >
              <div>
                <FormLabel
                  label="Gender"
                  required
                />

                <select
                  name="gender"
                  value={
                    formData.gender
                  }
                  onChange={
                    handleChange
                  }
                  className="
                    h-11
                    w-full
                    rounded-xl
                    border
                    border-gray-200
                    bg-white
                    px-3
                    text-sm
                    text-gray-700
                    outline-none
                    transition
                    focus:border-indigo-500
                    focus:ring-2
                    focus:ring-indigo-100
                  "
                >
                  <option value="male">
                    Male
                  </option>

                  <option value="female">
                    Female
                  </option>

                  <option value="other">
                    Other
                  </option>
                </select>

                {validationErrors.gender && (
                  <ErrorText
                    error={
                      validationErrors.gender
                    }
                  />
                )}
              </div>

              <FormInput
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
                value={
                  formData.dateOfBirth
                }
                onChange={
                  handleChange
                }
                icon={Calendar}
                error={
                  validationErrors
                    .dateOfBirth
                }
                required
              />
            </div>

            {/* =========================================== */}
            {/* MOBILE                                      */}
            {/* =========================================== */}

            <div>
              <FormLabel
                label="Mobile Number"
                required
              />

              <div
                className="
                  grid
                  grid-cols-[110px_1fr]
                  gap-3
                "
              >
                {/* Country code */}

                <div>
                  <input
                    type="text"
                    name="mobileCountryCode"
                    value={
                      formData
                        .mobileCountryCode
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="+91"
                    className={`
                      h-11
                      w-full
                      rounded-xl
                      border
                      bg-white
                      px-3
                      text-sm
                      text-gray-700
                      outline-none
                      transition

                      ${
                        validationErrors
                          .mobileCountryCode
                          ? "border-red-300 focus:border-red-500"
                          : "border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      }
                    `}
                  />
                </div>

                {/* Mobile */}

                <div
                  className={`
                    flex h-11
                    items-center
                    gap-2
                    rounded-xl
                    border
                    bg-white
                    px-3
                    transition

                    ${
                      validationErrors
                        .mobileNumber
                        ? "border-red-300"
                        : "border-gray-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100"
                    }
                  `}
                >
                  <Phone
                    className="
                      h-4 w-4
                      flex-shrink-0
                      text-gray-400
                    "
                  />

                  <input
                    type="text"
                    inputMode="numeric"
                    name="mobileNumber"
                    value={
                      formData
                        .mobileNumber
                    }
                    onChange={(
                      event
                    ) => {
                      const value =
                        event.target.value.replace(
                          /\D/g,
                          ""
                        );

                      setFormData(
                        (
                          previous
                        ) => ({
                          ...previous,

                          mobileNumber:
                            value,
                        })
                      );

                      if (
                        validationErrors.mobileNumber
                      ) {
                        setValidationErrors(
                          (
                            previous
                          ) => ({
                            ...previous,

                            mobileNumber:
                              "",
                          })
                        );
                      }
                    }}
                    placeholder="8989898988"
                    className="
                      w-full
                      bg-transparent
                      text-sm
                      text-gray-700
                      outline-none
                      placeholder:text-gray-400
                    "
                  />
                </div>
              </div>

              {(validationErrors.mobileCountryCode ||
                validationErrors.mobileNumber) && (
                <ErrorText
                  error={
                    validationErrors.mobileCountryCode ||
                    validationErrors.mobileNumber
                  }
                />
              )}
            </div>

            {/* =========================================== */}
            {/* CITY + STATE                                */}
            {/* =========================================== */}

            <div
              className="
                grid grid-cols-1
                gap-4
                md:grid-cols-2
              "
            >
              <FormInput
                label="City"
                name="city"
                value={
                  formData.city
                }
                onChange={
                  handleChange
                }
                placeholder="Hyderabad"
                icon={MapPin}
                error={
                  validationErrors.city
                }
                required
              />

              <FormInput
                label="State"
                name="state"
                value={
                  formData.state
                }
                onChange={
                  handleChange
                }
                placeholder="Telangana"
                icon={MapPin}
                error={
                  validationErrors.state
                }
                required
              />
            </div>

            {/* =========================================== */}
            {/* COUNTRY + LOCALITY                           */}
            {/* =========================================== */}

            <div
              className="
                grid grid-cols-1
                gap-4
                md:grid-cols-2
              "
            >
              <FormInput
                label="Country"
                name="country"
                value={
                  formData.country
                }
                onChange={
                  handleChange
                }
                placeholder="India"
                icon={MapPin}
                error={
                  validationErrors
                    .country
                }
                required
              />

              <FormInput
                label="Locality"
                name="locality"
                value={
                  formData.locality
                }
                onChange={
                  handleChange
                }
                placeholder="Ameerpet"
                icon={MapPin}
                error={
                  validationErrors
                    .locality
                }
                required
              />
            </div>

            {/* =========================================== */}
            {/* LANGUAGE                                    */}
            {/* =========================================== */}

            <div>
              <FormLabel
                label="Language"
                required
              />

              <div
                className={`
                  flex h-11
                  items-center
                  gap-2
                  rounded-xl
                  border
                  bg-white
                  px-3

                  ${
                    validationErrors
                      .languageIds
                      ? "border-red-300"
                      : "border-gray-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100"
                  }
                `}
              >
                <Languages
                  className="
                    h-4 w-4
                    text-gray-400
                  "
                />

                <select
                  value={
                    formData
                      .languageIds[0] ??
                    ""
                  }
                  onChange={
                    handleLanguageChange
                  }
                  className="
                    h-full
                    w-full
                    bg-transparent
                    text-sm
                    text-gray-700
                    outline-none
                  "
                >
                  <option value="">
                    Select Language
                  </option>

                  <option value="1">
                    Language 1
                  </option>

                  <option value="2">
                    Language 2
                  </option>

                  <option value="3">
                    Language 3
                  </option>

                  <option value="4">
                    Language 4
                  </option>

                  <option value="5">
                    Language 5
                  </option>
                </select>
              </div>

              {validationErrors.languageIds && (
                <ErrorText
                  error={
                    validationErrors
                      .languageIds
                  }
                />
              )}
            </div>

            {/* =========================================== */}
            {/* BIO                                         */}
            {/* =========================================== */}

            <div>
              <FormLabel
                label="Bio"
                required
              />

              <div
                className={`
                  flex
                  items-start
                  gap-2
                  rounded-xl
                  border
                  bg-white
                  px-3 py-3

                  ${
                    validationErrors.bio
                      ? "border-red-300"
                      : "border-gray-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100"
                  }
                `}
              >
                <FileText
                  className="
                    mt-0.5
                    h-4 w-4
                    flex-shrink-0
                    text-gray-400
                  "
                />

                <textarea
                  name="bio"
                  value={
                    formData.bio
                  }
                  onChange={
                    handleChange
                  }
                  rows={4}
                  maxLength={500}
                  placeholder="Love talking with people"
                  className="
                    w-full
                    resize-none
                    bg-transparent
                    text-sm
                    text-gray-700
                    outline-none
                    placeholder:text-gray-400
                  "
                />
              </div>

              <div
                className="
                  mt-1 flex
                  items-center
                  justify-between
                "
              >
                {validationErrors.bio ? (
                  <ErrorText
                    error={
                      validationErrors.bio
                    }
                  />
                ) : (
                  <span />
                )}

                <span
                  className="
                    text-xs
                    text-gray-400
                  "
                >
                  {
                    formData.bio.length
                  }
                  /500
                </span>
              </div>
            </div>
          </div>

          {/* =============================================== */}
          {/* FOOTER                                          */}
          {/* =============================================== */}

          <div
            className="
              sticky bottom-0
              flex items-center
              justify-end
              gap-3
              border-t
              border-gray-100
              bg-white
              px-6 py-4
            "
          >
            <button
              type="button"
              onClick={
                handleClose
              }
              disabled={
                addLoading
              }
              className="
                rounded-xl
                border
                border-gray-200
                bg-white
                px-5 py-2.5
                text-sm
                font-medium
                text-gray-600
                transition
                hover:bg-gray-50
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                addLoading
              }
              className="
                flex
                min-w-[135px]
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-indigo-600
                px-5 py-2.5
                text-sm
                font-medium
                text-white
                shadow-sm
                transition
                hover:bg-indigo-700
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {addLoading ? (
                <>
                  <Loader2
                    className="
                      h-4 w-4
                      animate-spin
                    "
                  />

                  Saving...
                </>
              ) : (
                <>
                  <UserPlus
                    className="h-4 w-4"
                  />

                  Save User
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ========================================================= */
/* FORM LABEL                                                */
/* ========================================================= */

const FormLabel = ({
  label,
  required,
}) => {
  return (
    <label
      className="
        mb-1.5
        block
        text-sm
        font-medium
        text-gray-700
      "
    >
      {label}

      {required && (
        <span
          className="
            ml-1
            text-red-500
          "
        >
          *
        </span>
      )}
    </label>
  );
};

/* ========================================================= */
/* FORM INPUT                                                */
/* ========================================================= */

const FormInput = ({
  label,
  icon: Icon,
  error,
  required,
  ...props
}) => {
  return (
    <div>
      <FormLabel
        label={label}
        required={required}
      />

      <div
        className={`
          flex h-11
          items-center
          gap-2
          rounded-xl
          border
          bg-white
          px-3
          transition

          ${
            error
              ? "border-red-300 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100"
              : "border-gray-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100"
          }
        `}
      >
        {Icon && (
          <Icon
            className="
              h-4 w-4
              flex-shrink-0
              text-gray-400
            "
          />
        )}

        <input
          {...props}
          className="
            w-full
            bg-transparent
            text-sm
            text-gray-700
            outline-none
            placeholder:text-gray-400
          "
        />
      </div>

      {error && (
        <ErrorText
          error={error}
        />
      )}
    </div>
  );
};

/* ========================================================= */
/* ERROR TEXT                                                */
/* ========================================================= */

const ErrorText = ({
  error,
}) => {
  return (
    <p
      className="
        mt-1
        text-xs
        text-red-500
      "
    >
      {error}
    </p>
  );
};

export default AddUserModel;