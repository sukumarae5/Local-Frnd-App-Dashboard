import React, {
  useEffect,
  useState,
} from "react";

import {
  createPortal,
} from "react-dom";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  X,
  Phone,
  Mail,
  Coins,
  PhoneCall,
  LogIn,
  Loader2,
} from "lucide-react";

import Card from "../../components/ui/Card";

import {
  usersFetchRequest,
  usersStatusRequest,
  usersStatusReset,
} from "../../features/Users/UsersAction";

const UserDetailsModal = ({
  user,
  onClose,
}) => {
  const dispatch =
    useDispatch();

  /* ====================================================== */
  /* SUSPEND MODAL STATE                                    */
  /* ====================================================== */

  const [
    showSuspendModal,
    setShowSuspendModal,
  ] = useState(false);

  const [
    suspendReason,
    setSuspendReason,
  ] = useState("");

  /* ====================================================== */
  /* BLOCK MODAL STATE                                      */
  /* ====================================================== */

  const [
    showBlockModal,
    setShowBlockModal,
  ] = useState(false);

  const [
    blockReason,
    setBlockReason,
  ] = useState("");

  /* ====================================================== */
  /* REDUX STATE                                            */
  /* ====================================================== */

  const {
    statusLoading,
    statusSuccess,
    statusError,
    statusMessage,
  } = useSelector(
    (state) =>
      state.users
  );

  /* ====================================================== */
  /* STATUS SUCCESS                                         */
  /* ====================================================== */

  useEffect(() => {
    if (!statusSuccess) {
      return;
    }

    console.log(
      "STATUS SUCCESS:",
      statusMessage
    );

    /*
     * Close both status modals.
     */

    setShowSuspendModal(
      false
    );

    setShowBlockModal(
      false
    );

    /*
     * Clear entered reasons.
     */

    setSuspendReason("");

    setBlockReason("");

    /*
     * Refresh users from backend.
     */

    dispatch(
      usersFetchRequest()
    );

    /*
     * Reset status Redux.
     */

    dispatch(
      usersStatusReset()
    );

    /*
     * Close user details drawer.
     */

    onClose();
  }, [
    statusSuccess,
    statusMessage,
    dispatch,
    onClose,
  ]);

  /* ====================================================== */
  /* LOCK BODY SCROLL                                       */
  /* ====================================================== */

  useEffect(() => {
    if (!user) {
      return;
    }

    const oldOverflow =
      document.body.style
        .overflow;

    document.body.style.overflow =
      "hidden";

    return () => {
      document.body.style.overflow =
        oldOverflow;
    };
  }, [user]);

  /* ====================================================== */
  /* ESC KEY                                                */
  /* ====================================================== */

  useEffect(() => {
    if (!user) {
      return;
    }

    const handleEscape = (
      event
    ) => {
      if (
        event.key !==
        "Escape"
      ) {
        return;
      }

      /*
       * Don't close while API
       * request is running.
       */

      if (statusLoading) {
        return;
      }

      /*
       * Suspend modal first.
       */

      if (
        showSuspendModal
      ) {
        setShowSuspendModal(
          false
        );

        setSuspendReason("");

        dispatch(
          usersStatusReset()
        );

        return;
      }

      /*
       * Block modal next.
       */

      if (
        showBlockModal
      ) {
        setShowBlockModal(
          false
        );

        setBlockReason("");

        dispatch(
          usersStatusReset()
        );

        return;
      }

      onClose();
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [
    user,
    statusLoading,
    showSuspendModal,
    showBlockModal,
    dispatch,
    onClose,
  ]);

  /* ====================================================== */
  /* USER CHECK                                             */
  /* ====================================================== */

  if (!user) {
    return null;
  }

  /* ====================================================== */
  /* USER ID                                                */
  /* ====================================================== */

  const userId =
    user?.user_id ??
    user?.userId ??
    user?.id ??
    user?._id;

  /* ====================================================== */
  /* CURRENT STATUS                                         */
  /* ====================================================== */

  const currentStatus = String(user?.status || "").toLowerCase();
  const isBlocked = currentStatus === "blocked";
  const isSuspended = currentStatus === "suspended";

  // Unblock and Unsuspend both set the user back to active
  const handleReactivate = (action) => {
    if (!userId) return;
    if (!window.confirm(`${action} ${user?.name || "this user"}?`)) return;

    dispatch(usersStatusReset());
    dispatch(usersStatusRequest({ userId, status: "active" }));
  };

  /* ====================================================== */
  /* OPEN SUSPEND MODAL                                     */
  /* ====================================================== */

  const handleSuspend = () => {
    if (!userId) {
      console.error(
        "USER ID IS MISSING:",
        user
      );

      return;
    }

    dispatch(
      usersStatusReset()
    );

    setSuspendReason("");

    setShowSuspendModal(
      true
    );
  };

  /* ====================================================== */
  /* CLOSE SUSPEND MODAL                                    */
  /* ====================================================== */

  const handleCloseSuspendModal =
    () => {
      if (
        statusLoading
      ) {
        return;
      }

      setShowSuspendModal(
        false
      );

      setSuspendReason("");

      dispatch(
        usersStatusReset()
      );
    };

  /* ====================================================== */
  /* CONFIRM SUSPEND                                        */
  /* ====================================================== */

  const handleConfirmSuspend =
    () => {
      if (!userId) {
        console.error(
          "USER ID IS MISSING"
        );

        return;
      }

      const reason =
        suspendReason.trim();

      if (!reason) {
        console.error(
          "SUSPEND REASON IS REQUIRED"
        );

        return;
      }

      const payload = {
        userId,

        status:
          "suspended",

        reason,
      };

      console.log(
        "SUSPEND DISPATCH PAYLOAD:",
        payload
      );

      /*
       * SAME STATUS REDUX
       */

      dispatch(
        usersStatusRequest(
          payload
        )
      );
    };

  /* ====================================================== */
  /* OPEN BLOCK MODAL                                       */
  /* ====================================================== */

  const handleOpenBlockModal =
    () => {
      if (!userId) {
        console.error(
          "BLOCK USER ID IS MISSING:",
          user
        );

        return;
      }

      dispatch(
        usersStatusReset()
      );

      setBlockReason("");

      setShowBlockModal(
        true
      );
    };

  /* ====================================================== */
  /* CLOSE BLOCK MODAL                                      */
  /* ====================================================== */

  const handleCloseBlockModal =
    () => {
      if (
        statusLoading
      ) {
        return;
      }

      setShowBlockModal(
        false
      );

      setBlockReason("");

      dispatch(
        usersStatusReset()
      );
    };

  /* ====================================================== */
  /* CONFIRM BLOCK                                          */
  /* ====================================================== */

  const handleBlockUser =
    () => {
      if (!userId) {
        console.error(
          "BLOCK USER ID IS MISSING:",
          user
        );

        return;
      }

      const reason =
        blockReason.trim();

      if (!reason) {
        console.error(
          "BLOCK REASON IS REQUIRED"
        );

        return;
      }

      const payload = {
        userId,

        status:
          "blocked",

        reason,
      };

      console.log(
        "BLOCK DISPATCH PAYLOAD:",
        payload
      );

      /*
       * SAME STATUS REDUX
       */

      dispatch(
        usersStatusRequest(
          payload
        )
      );
    };

  /* ====================================================== */
  /* STATUS COLORS                                          */
  /* ====================================================== */

  const statusToneMap = {
    Active:
      "bg-emerald-50 text-emerald-600",

    active:
      "bg-emerald-50 text-emerald-600",

    Inactive:
      "bg-gray-100 text-gray-500",

    inactive:
      "bg-gray-100 text-gray-500",

    Suspended:
      "bg-rose-50 text-rose-600",

    suspended:
      "bg-rose-50 text-rose-600",

    Blocked:
      "bg-red-50 text-red-600",

    blocked:
      "bg-red-50 text-red-600",
  };

  /* ====================================================== */
  /* USER VALUES                                            */
  /* ====================================================== */

  const photo =
    user?.photo ||
    null;

  const initials =
    user?.avatar ||
    user?.name
      ?.slice(0, 1)
      ?.toUpperCase() ||
    "U";

  const calls =
    user?.calls ??
    "—";

  const gender =
    user?.gender ||
    "—";

  const activity =
    user?.activity || [
      {
        label:
          "Logged in successfully",

        meta:
          "Recently",

        tone:
          "bg-emerald-500",

        icon:
          LogIn,
      },
    ];

  /* ====================================================== */
  /* MODAL CONTENT                                          */
  /* ====================================================== */

  const modalContent = (
    <div
      className="
        fixed
        inset-0
        z-[99999]
      "
    >
      {/* ================================================== */}
      {/* BACKDROP                                           */}
      {/* ================================================== */}

      <div
        className="
          absolute
          inset-0
          bg-black/40
        "
        onClick={
          statusLoading ||
          showSuspendModal ||
          showBlockModal
            ? undefined
            : onClose
        }
        aria-hidden="true"
      />

      {/* ================================================== */}
      {/* USER DETAILS DRAWER                                */}
      {/* ================================================== */}

      <aside
        className="
          absolute
          bottom-0
          right-0
          top-0
          flex
          h-[100dvh]
          w-full
          max-w-[450px]
          flex-col
          overflow-hidden
          bg-white
          shadow-2xl
        "
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
      >
        {/* ================================================= */}
        {/* HEADER                                            */}
        {/* ================================================= */}

        <div
          className="
            relative
            z-50
            flex
            h-[64px]
            min-h-[64px]
            shrink-0
            items-center
            justify-between
            border-b
            border-gray-200
            bg-white
            px-6
          "
        >
          <h2
            id="user-details-title"
            className="
              text-lg
              font-semibold
              text-gray-800
            "
          >
            User Details
          </h2>

          <button
            type="button"
            onClick={
              onClose
            }
            disabled={
              statusLoading
            }
            aria-label="Close"
            title="Close"
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-lg
              border
              border-gray-200
              bg-white
              text-gray-500
              shadow-sm
              transition
              hover:bg-gray-100
              hover:text-gray-900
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

        {/* ================================================= */}
        {/* BODY                                              */}
        {/* ================================================= */}

        <div
          className="
            min-h-0
            flex-1
            overflow-y-auto
            overflow-x-hidden
            bg-white
          "
        >
          <div
            className="
              space-y-7
              px-7
              py-7
            "
          >
            {/* ============================================= */}
            {/* USER PROFILE                                  */}
            {/* ============================================= */}

            <div
              className="
                flex
                flex-col
                items-center
                text-center
              "
            >
              {photo ? (
                <img
                  src={
                    photo
                  }
                  alt={
                    user?.name ||
                    "User"
                  }
                  className="
                    h-[100px]
                    w-[100px]
                    rounded-full
                    object-cover
                  "
                />
              ) : (
                <div
                  className="
                    flex
                    h-[100px]
                    w-[100px]
                    items-center
                    justify-center
                    rounded-full
                    bg-indigo-50
                    text-[28px]
                    font-medium
                    text-indigo-600
                  "
                >
                  {initials}
                </div>
              )}

              <h3
                className="
                  mt-4
                  text-[22px]
                  font-bold
                  text-gray-800
                "
              >
                {user?.name ||
                  "—"}
              </h3>

              <p
                className="
                  mt-1
                  text-sm
                  text-gray-400
                "
              >
                ID: #
                {userId ||
                  "—"}
              </p>

              <div
                className="
                  mt-3
                  flex
                  items-center
                  justify-center
                  gap-2
                "
              >
                <span
                  className={`
                    rounded-full
                    px-3
                    py-1
                    text-sm
                    font-medium
                    ${
                      statusToneMap[
                        user?.status
                      ] ||
                      "bg-gray-100 text-gray-500"
                    }
                  `}
                >
                  {user?.status ||
                    "Unknown"}
                </span>

                <span
                  className={`
                    rounded-full
                    px-3
                    py-1
                    text-sm
                    font-medium
                    ${
                      user?.subTone ||
                      "bg-gray-100 text-gray-500"
                    }
                  `}
                >
                  {user?.subscription ||
                    "—"}
                </span>
              </div>
            </div>

            {/* ============================================= */}
            {/* STAT CARDS                                    */}
            {/* ============================================= */}

            <div
              className="
                grid
                grid-cols-3
                gap-3
              "
            >
              <Card
                className="
                  !rounded-2xl
                  !p-4
                  text-center
                "
              >
                <p
                  className="
                    text-[11px]
                    font-medium
                    uppercase
                    text-gray-400
                  "
                >
                  Wallet
                </p>

                <p
                  className="
                    mt-2
                    text-lg
                    font-bold
                    text-gray-800
                  "
                >
                  {user?.wallet ??
                    "0"}
                </p>
              </Card>

              <Card
                className="
                  !rounded-2xl
                  !p-4
                  text-center
                "
              >
                <p
                  className="
                    text-[11px]
                    font-medium
                    uppercase
                    text-gray-400
                  "
                >
                  Coins
                </p>

                <div
                  className="
                    mt-2
                    flex
                    items-center
                    justify-center
                    gap-1
                  "
                >
                  <Coins
                    className="
                      h-4
                      w-4
                      text-amber-500
                    "
                  />

                  <p
                    className="
                      text-lg
                      font-bold
                      text-gray-800
                    "
                  >
                    {user?.coins ??
                      "0"}
                  </p>
                </div>
              </Card>

              <Card
                className="
                  !rounded-2xl
                  !p-4
                  text-center
                "
              >
                <p
                  className="
                    text-[11px]
                    font-medium
                    uppercase
                    text-gray-400
                  "
                >
                  Calls
                </p>

                <div
                  className="
                    mt-2
                    flex
                    items-center
                    justify-center
                    gap-1
                  "
                >
                  <PhoneCall
                    className="
                      h-4
                      w-4
                      text-indigo-500
                    "
                  />

                  <p
                    className="
                      text-lg
                      font-bold
                      text-gray-800
                    "
                  >
                    {calls}
                  </p>
                </div>
              </Card>
            </div>

            {/* ============================================= */}
            {/* DETAILED INFORMATION                          */}
            {/* ============================================= */}

            <div>
              <h4
                className="
                  mb-3
                  text-xs
                  font-semibold
                  uppercase
                  tracking-wide
                  text-gray-400
                "
              >
                Detailed Information
              </h4>

              <div
                className="
                  grid
                  grid-cols-2
                  gap-x-6
                  gap-y-5
                  border-t
                  border-gray-100
                  pt-4
                "
              >
                {/* FULL NAME */}

                <div
                  className="
                    min-w-0
                  "
                >
                  <p
                    className="
                      text-sm
                      text-gray-400
                    "
                  >
                    Full Name
                  </p>

                  <p
                    className="
                      mt-1
                      break-words
                      font-semibold
                      text-gray-700
                    "
                  >
                    {user?.name ||
                      "—"}
                  </p>
                </div>

                {/* EMAIL */}

                <div
                  className="
                    min-w-0
                  "
                >
                  <p
                    className="
                      text-sm
                      text-gray-400
                    "
                  >
                    Email Address
                  </p>

                  <div
                    className="
                      mt-1
                      flex
                      items-start
                      gap-2
                    "
                  >
                    <Mail
                      className="
                        mt-0.5
                        h-4
                        w-4
                        shrink-0
                        text-gray-400
                      "
                    />

                    <p
                      className="
                        break-all
                        font-semibold
                        text-gray-700
                      "
                    >
                      {user?.email ||
                        "—"}
                    </p>
                  </div>
                </div>

                {/* MOBILE */}

                <div
                  className="
                    min-w-0
                  "
                >
                  <p
                    className="
                      text-sm
                      text-gray-400
                    "
                  >
                    Mobile
                  </p>

                  <div
                    className="
                      mt-1
                      flex
                      items-center
                      gap-2
                    "
                  >
                    <Phone
                      className="
                        h-4
                        w-4
                        shrink-0
                        text-gray-400
                      "
                    />

                    <p
                      className="
                        font-semibold
                        text-gray-700
                      "
                    >
                      {user?.phone ||
                        "—"}
                    </p>
                  </div>
                </div>

                {/* GENDER */}

                <div>
                  <p
                    className="
                      text-sm
                      text-gray-400
                    "
                  >
                    Gender
                  </p>

                  <p
                    className="
                      mt-1
                      font-semibold
                      text-gray-700
                    "
                  >
                    {gender}
                  </p>
                </div>

                {/* LOCATION */}

                <div>
                  <p
                    className="
                      text-sm
                      text-gray-400
                    "
                  >
                    City/State
                  </p>

                  <p
                    className="
                      mt-1
                      font-semibold
                      text-gray-700
                    "
                  >
                    {user?.location ||
                      "—"}
                  </p>
                </div>

                {/* LANGUAGE */}

                <div>
                  <p
                    className="
                      text-sm
                      text-gray-400
                    "
                  >
                    Language
                  </p>

                  <p
                    className="
                      mt-1
                      font-semibold
                      text-gray-700
                    "
                  >
                    {user?.language ||
                      "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* ============================================= */}
            {/* RECENT ACTIVITY                               */}
            {/* ============================================= */}

            <div>
              <h4
                className="
                  mb-3
                  text-xs
                  font-semibold
                  uppercase
                  tracking-wide
                  text-gray-400
                "
              >
                Recent Activity
              </h4>

              <div
                className="
                  space-y-4
                  border-t
                  border-gray-100
                  pt-4
                "
              >
                {activity.map(
                  (
                    item,
                    index
                  ) => {
                    const ActivityIcon =
                      item?.icon;

                    return (
                      <div
                        key={`${item?.label}-${index}`}
                        className="
                          flex
                          items-start
                          gap-3
                        "
                      >
                        <span
                          className={`
                            mt-2
                            h-2
                            w-2
                            shrink-0
                            rounded-full
                            ${
                              item?.tone ||
                              "bg-gray-400"
                            }
                          `}
                        />

                        <div
                          className="
                            min-w-0
                            flex-1
                          "
                        >
                          <div
                            className="
                              flex
                              items-center
                              gap-2
                            "
                          >
                            {ActivityIcon && (
                              <ActivityIcon
                                className="
                                  h-4
                                  w-4
                                  text-gray-400
                                "
                              />
                            )}

                            <p
                              className="
                                text-sm
                                font-medium
                                text-gray-700
                              "
                            >
                              {
                                item?.label
                              }
                            </p>
                          </div>

                          <p
                            className="
                              mt-1
                              text-xs
                              text-gray-400
                            "
                          >
                            {
                              item?.meta
                            }
                          </p>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>

            {/* ============================================= */}
            {/* STATUS ERROR                                  */}
            {/* ============================================= */}

            {statusError &&
              !showSuspendModal &&
              !showBlockModal && (
                <div
                  className="
                    rounded-xl
                    border
                    border-red-200
                    bg-red-50
                    px-4
                    py-3
                    text-center
                    text-sm
                    text-red-600
                  "
                >
                  {typeof statusError ===
                  "string"
                    ? statusError
                    : "Failed to update user status"}
                </div>
              )}

            <div className="h-2" />
          </div>
        </div>

        {/* ================================================= */}
        {/* FOOTER                                            */}
        {/* ================================================= */}

        <div
          className="
            relative
            z-50
            flex
            h-[82px]
            min-h-[82px]
            shrink-0
            items-center
            gap-3
            border-t
            border-gray-200
            bg-white
            px-5
          "
        >
          {/* SUSPEND / UNSUSPEND (hidden while blocked) */}

          {!isBlocked && (
          <button
            type="button"
            onClick={
              isSuspended
                ? () => handleReactivate("Unsuspend")
                : handleSuspend
            }
            disabled={
              statusLoading
            }
            className="
              flex
              h-12
              flex-1
              items-center
              justify-center
              rounded-xl
              border
              border-gray-200
              bg-white
              text-sm
              font-semibold
              text-gray-800
              transition
              hover:bg-gray-50
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {isSuspended ? "Unsuspend" : "Suspend"}
          </button>
          )}

          {/* BLOCK / UNBLOCK */}

          <button
            type="button"
            onClick={
              isBlocked
                ? () => handleReactivate("Unblock")
                : handleOpenBlockModal
            }
            disabled={
              statusLoading
            }
            className="
              flex
              h-12
              flex-1
              items-center
              justify-center
              rounded-xl
              bg-rose-600
              text-sm
              font-semibold
              text-white
              transition
              hover:bg-rose-700
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {isBlocked ? "Unblock Account" : "Block Account"}
          </button>
        </div>
      </aside>

      {/* ================================================== */}
      {/* SUSPEND REASON MODAL                               */}
      {/* ================================================== */}

      {showSuspendModal && (
        <div
          className="
            absolute
            inset-0
            z-[999999]
            flex
            items-center
            justify-center
            bg-black/40
            px-4
          "
        >
          <div
            className="
              w-full
              max-w-[420px]
              overflow-hidden
              rounded-2xl
              bg-white
              shadow-2xl
            "
            role="dialog"
            aria-modal="true"
            aria-labelledby="suspend-user-title"
          >
            {/* HEADER */}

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
                <h3
                  id="suspend-user-title"
                  className="
                    text-lg
                    font-semibold
                    text-gray-800
                  "
                >
                  Suspend User
                </h3>

                <p
                  className="
                    mt-1
                    text-xs
                    text-gray-400
                  "
                >
                  User ID: #
                  {userId}
                </p>
              </div>

              <button
                type="button"
                onClick={
                  handleCloseSuspendModal
                }
                disabled={
                  statusLoading
                }
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-lg
                  text-gray-500
                  transition
                  hover:bg-gray-100
                  hover:text-gray-800
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* BODY */}

            <div
              className="
                space-y-5
                p-6
              "
            >
              <div
                className="
                  rounded-xl
                  bg-gray-50
                  px-4
                  py-3
                "
              >
                <p
                  className="
                    text-xs
                    text-gray-400
                  "
                >
                  Suspending User
                </p>

                <p
                  className="
                    mt-1
                    font-semibold
                    text-gray-800
                  "
                >
                  {user?.name ||
                    "—"}
                </p>
              </div>

              <div>
                <label
                  htmlFor="suspendReason"
                  className="
                    mb-2
                    block
                    text-sm
                    font-medium
                    text-gray-700
                  "
                >
                  Reason
                </label>

                <textarea
                  id="suspendReason"
                  value={
                    suspendReason
                  }
                  onChange={(
                    event
                  ) =>
                    setSuspendReason(
                      event.target.value
                    )
                  }
                  disabled={
                    statusLoading
                  }
                  rows={4}
                  placeholder="Enter suspend reason"
                  className="
                    w-full
                    resize-none
                    rounded-xl
                    border
                    border-gray-200
                    px-3
                    py-3
                    text-sm
                    text-gray-700
                    outline-none
                    transition
                    focus:border-indigo-400
                    focus:ring-2
                    focus:ring-indigo-100
                    disabled:bg-gray-50
                  "
                />
              </div>

              {statusError && (
                <div
                  className="
                    rounded-xl
                    border
                    border-red-200
                    bg-red-50
                    px-3
                    py-2
                    text-sm
                    text-red-600
                  "
                >
                  {typeof statusError ===
                  "string"
                    ? statusError
                    : "Failed to suspend user"}
                </div>
              )}
            </div>

            {/* FOOTER */}

            <div
              className="
                flex
                gap-3
                border-t
                border-gray-100
                px-6
                py-4
              "
            >
              <button
                type="button"
                onClick={
                  handleCloseSuspendModal
                }
                disabled={
                  statusLoading
                }
                className="
                  h-11
                  flex-1
                  rounded-xl
                  border
                  border-gray-200
                  bg-white
                  text-sm
                  font-semibold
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
                type="button"
                onClick={
                  handleConfirmSuspend
                }
                disabled={
                  statusLoading ||
                  !suspendReason.trim()
                }
                className="
                  flex
                  h-11
                  flex-1
                  items-center
                  justify-center
                  rounded-xl
                  bg-amber-500
                  text-sm
                  font-semibold
                  text-white
                  transition
                  hover:bg-amber-600
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >
                {statusLoading ? (
                  <>
                    <Loader2
                      className="
                        mr-2
                        h-4
                        w-4
                        animate-spin
                      "
                    />

                    Suspending...
                  </>
                ) : (
                  "Confirm Suspend"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* BLOCK REASON MODAL                                 */}
      {/* ================================================== */}

      {showBlockModal && (
        <div
          className="
            absolute
            inset-0
            z-[999999]
            flex
            items-center
            justify-center
            bg-black/40
            px-4
          "
        >
          <div
            className="
              w-full
              max-w-[420px]
              overflow-hidden
              rounded-2xl
              bg-white
              shadow-2xl
            "
            role="dialog"
            aria-modal="true"
            aria-labelledby="block-user-title"
          >
            {/* HEADER */}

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
                <h3
                  id="block-user-title"
                  className="
                    text-lg
                    font-semibold
                    text-gray-800
                  "
                >
                  Block Account
                </h3>

                <p
                  className="
                    mt-1
                    text-xs
                    text-gray-400
                  "
                >
                  User ID: #
                  {userId}
                </p>
              </div>

              <button
                type="button"
                onClick={
                  handleCloseBlockModal
                }
                disabled={
                  statusLoading
                }
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-lg
                  text-gray-500
                  transition
                  hover:bg-gray-100
                  hover:text-gray-800
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* BODY */}

            <div
              className="
                space-y-5
                p-6
              "
            >
              <div
                className="
                  rounded-xl
                  bg-gray-50
                  px-4
                  py-3
                "
              >
                <p
                  className="
                    text-xs
                    text-gray-400
                  "
                >
                  Blocking User
                </p>

                <p
                  className="
                    mt-1
                    font-semibold
                    text-gray-800
                  "
                >
                  {user?.name ||
                    "—"}
                </p>
              </div>

              <div>
                <label
                  htmlFor="blockReason"
                  className="
                    mb-2
                    block
                    text-sm
                    font-medium
                    text-gray-700
                  "
                >
                  Reason
                </label>

                <textarea
                  id="blockReason"
                  value={
                    blockReason
                  }
                  onChange={(
                    event
                  ) =>
                    setBlockReason(
                      event.target.value
                    )
                  }
                  disabled={
                    statusLoading
                  }
                  rows={4}
                  placeholder="Enter block reason"
                  className="
                    w-full
                    resize-none
                    rounded-xl
                    border
                    border-gray-200
                    px-3
                    py-3
                    text-sm
                    text-gray-700
                    outline-none
                    transition
                    focus:border-indigo-400
                    focus:ring-2
                    focus:ring-indigo-100
                    disabled:bg-gray-50
                  "
                />
              </div>

              {statusError && (
                <div
                  className="
                    rounded-xl
                    border
                    border-red-200
                    bg-red-50
                    px-3
                    py-2
                    text-sm
                    text-red-600
                  "
                >
                  {typeof statusError ===
                  "string"
                    ? statusError
                    : "Failed to block user"}
                </div>
              )}
            </div>

            {/* FOOTER */}

            <div
              className="
                flex
                gap-3
                border-t
                border-gray-100
                px-6
                py-4
              "
            >
              <button
                type="button"
                onClick={
                  handleCloseBlockModal
                }
                disabled={
                  statusLoading
                }
                className="
                  h-11
                  flex-1
                  rounded-xl
                  border
                  border-gray-200
                  bg-white
                  text-sm
                  font-semibold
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
                type="button"
                onClick={
                  handleBlockUser
                }
                disabled={
                  statusLoading ||
                  !blockReason.trim()
                }
                className="
                  flex
                  h-11
                  flex-1
                  items-center
                  justify-center
                  rounded-xl
                  bg-rose-600
                  text-sm
                  font-semibold
                  text-white
                  transition
                  hover:bg-rose-700
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >
                {statusLoading ? (
                  <>
                    <Loader2
                      className="
                        mr-2
                        h-4
                        w-4
                        animate-spin
                      "
                    />

                    Blocking...
                  </>
                ) : (
                  "Confirm Block"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  /* ====================================================== */
  /* PORTAL                                                 */
  /* ====================================================== */

  return createPortal(
    modalContent,
    document.body
  );
};

export default UserDetailsModal;