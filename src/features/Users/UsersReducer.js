import {
  USERS_FETCH_REQUEST,
  USERS_FETCH_SUCCESS,
  USERS_FETCH_FAILURE,

  USERS_ADD_REQUEST,
  USERS_ADD_SUCCESS,
  USERS_ADD_FAILURE,
  USERS_ADD_RESET,

  USERS_DELETE_REQUEST,
  USERS_DELETE_SUCCESS,
  USERS_DELETE_FAILURE,
  USERS_DELETE_RESET,

  USERS_EDIT_FETCH_REQUEST,
  USERS_EDIT_FETCH_SUCCESS,
  USERS_EDIT_FETCH_FAILURE,

  USERS_EDIT_REQUEST,
  USERS_EDIT_SUCCESS,
  USERS_EDIT_FAILURE,
  USERS_EDIT_RESET,

  USERS_STATUS_REQUEST,
  USERS_STATUS_SUCCESS,
  USERS_STATUS_FAILURE,
  USERS_STATUS_RESET,
} from "./UsersType";

const initialState = {
  users: [],
  totalItems: 0,

  loading: false,
  error: null,

  /* ======================================================= */
  /* ADD USER                                                */
  /* ======================================================= */

  addLoading: false,
  addSuccess: false,
  addError: null,
  addPayload: null,
  addedUser: null,

  /* ======================================================= */
  /* DELETE USER                                             */
  /* ======================================================= */

  deleteLoading: false,
  deleteSuccess: false,
  deleteError: null,
  deletingUserId: null,
  deleteMessage: "",

  /* ======================================================= */
  /* EDIT USER                                               */
  /* ======================================================= */

  editFetchLoading: false,
  editLoading: false,
  editSuccess: false,
  editError: null,
  editUser: null,
  editingUserId: null,
  editMessage: "",

  /* ======================================================= */
  /* STATUS                                                  */
  /* ======================================================= */

  statusLoading: false,
  statusSuccess: false,
  statusError: null,
  statusUpdatingUserId: null,
  statusMessage: "",
};

/* ========================================================= */
/* GET USER ID                                               */
/* ========================================================= */

const getUserId = (
  user
) =>
  user?.id ??
  user?.user_id ??
  user?.userId ??
  user?._id;

/* ========================================================= */
/* REDUCER                                                   */
/* ========================================================= */

const UsersReducer = (
  state = initialState,
  action
) => {
  switch (
    action.type
  ) {
    /* ===================================================== */
    /* FETCH USERS                                           */
    /* ===================================================== */

    case USERS_FETCH_REQUEST:
      return {
        ...state,

        loading: true,
        error: null,
      };

    case USERS_FETCH_SUCCESS:
      return {
        ...state,

        loading: false,

        users:
          Array.isArray(
            action.payload?.users
          )
            ? action.payload
                .users
            : [],

        totalItems:
          action.payload
            ?.totalItems ??
          0,

        error: null,
      };

    case USERS_FETCH_FAILURE:
      return {
        ...state,

        loading: false,

        error:
          action.payload,
      };

    /* ===================================================== */
    /* ADD USER                                              */
    /* ===================================================== */

    case USERS_ADD_REQUEST:
      return {
        ...state,

        addLoading: true,
        addSuccess: false,
        addError: null,

        addPayload:
          action.payload,
      };

    case USERS_ADD_SUCCESS:
      return {
        ...state,

        addLoading: false,
        addSuccess: true,
        addError: null,

        addedUser:
          action.payload,

        users: [
          action.payload,
          ...state.users,
        ],

        totalItems:
          state.totalItems +
          1,
      };

    case USERS_ADD_FAILURE:
      return {
        ...state,

        addLoading: false,
        addSuccess: false,

        addError:
          action.payload,
      };

    case USERS_ADD_RESET:
      return {
        ...state,

        addLoading: false,
        addSuccess: false,
        addError: null,
        addedUser: null,
      };

    /* ===================================================== */
    /* DELETE USER                                           */
    /* ===================================================== */

    case USERS_DELETE_REQUEST:
      return {
        ...state,

        deleteLoading: true,
        deleteSuccess: false,
        deleteError: null,
        deleteMessage: "",

        deletingUserId:
          action.payload,
      };

    case USERS_DELETE_SUCCESS: {
      const {
        userId,
        message,
      } = action.payload;

      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: true,
        deleteError: null,

        deletingUserId:
          null,

        deleteMessage:
          message ||
          "User deleted successfully",

        /*
         * Remove only the user
         * returned by successful
         * DELETE API.
         */

        users:
          state.users.filter(
            (user) =>
              String(
                getUserId(
                  user
                )
              ) !==
              String(
                userId
              )
          ),

        totalItems:
          Math.max(
            0,
            state.totalItems -
              1
          ),
      };
    }

    case USERS_DELETE_FAILURE:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: false,

        deleteError:
          action.payload,

        deletingUserId:
          null,
      };

    case USERS_DELETE_RESET:
      return {
        ...state,

        deleteLoading: false,
        deleteSuccess: false,
        deleteError: null,

        deletingUserId:
          null,

        deleteMessage: "",
      };

    /* ===================================================== */
    /* GET EDIT USER                                         */
    /* ===================================================== */

    case USERS_EDIT_FETCH_REQUEST:
      return {
        ...state,

        editFetchLoading:
          true,

        editLoading: false,
        editSuccess: false,
        editError: null,

        editUser: null,

        editingUserId:
          action.payload,

        editMessage: "",
      };

    case USERS_EDIT_FETCH_SUCCESS:
      return {
        ...state,

        editFetchLoading:
          false,

        editError: null,

        editUser:
          action.payload
            .user,

        editingUserId:
          action.payload
            .userId,
      };

    case USERS_EDIT_FETCH_FAILURE:
      return {
        ...state,

        editFetchLoading:
          false,

        editError:
          action.payload,

        editUser: null,

        editingUserId:
          null,
      };

    /* ===================================================== */
    /* UPDATE USER                                           */
    /* ===================================================== */

    case USERS_EDIT_REQUEST:
      return {
        ...state,

        editLoading: true,
        editSuccess: false,
        editError: null,
        editMessage: "",
      };

    case USERS_EDIT_SUCCESS: {
      const {
        userId,
        user:
          updatedUser,
        message,
      } =
        action.payload;

      return {
        ...state,

        editLoading: false,
        editSuccess: true,
        editError: null,

        editMessage:
          message ||
          "User updated successfully",

        users:
          state.users.map(
            (user) =>
              String(
                getUserId(
                  user
                )
              ) ===
              String(
                userId
              )
                ? {
                    ...user,

                    ...(
                      updatedUser ||
                      {}
                    ),
                  }
                : user
          ),

        editUser:
          updatedUser ??
          state.editUser,
      };
    }

    case USERS_EDIT_FAILURE:
      return {
        ...state,

        editLoading: false,
        editSuccess: false,

        editError:
          action.payload,
      };

    case USERS_EDIT_RESET:
      return {
        ...state,

        editFetchLoading:
          false,

        editLoading: false,
        editSuccess: false,
        editError: null,

        editUser: null,

        editingUserId:
          null,

        editMessage: "",
      };

    /* ===================================================== */
    /* UPDATE STATUS                                         */
    /* ===================================================== */

    case USERS_STATUS_REQUEST:
      return {
        ...state,

        statusLoading: true,
        statusSuccess: false,
        statusError: null,
        statusMessage: "",

        statusUpdatingUserId:
          action.payload
            .userId,
      };

    case USERS_STATUS_SUCCESS: {
      const {
        userId,
        status,
        user:
          updatedUser,
        message,
      } =
        action.payload;

      const normalizedStatus =
        String(
          status || ""
        )
          .trim()
          .toLowerCase();

      const isActive =
        normalizedStatus ===
        "active";

      return {
        ...state,

        statusLoading: false,
        statusSuccess: true,
        statusError: null,

        statusUpdatingUserId:
          null,

        statusMessage:
          message ||
          "User status updated successfully",

        users:
          state.users.map(
            (user) => {
              if (
                String(
                  getUserId(
                    user
                  )
                ) !==
                String(
                  userId
                )
              ) {
                return user;
              }

              return {
                ...user,

                ...(
                  updatedUser ||
                  {}
                ),

                status,

                account_status:
                  status,

                accountStatus:
                  status,

                is_active:
                  isActive,

                isActive,
              };
            }
          ),
      };
    }

    case USERS_STATUS_FAILURE:
      return {
        ...state,

        statusLoading: false,
        statusSuccess: false,

        statusError:
          action.payload,

        statusUpdatingUserId:
          null,
      };

    case USERS_STATUS_RESET:
      return {
        ...state,

        statusLoading: false,
        statusSuccess: false,
        statusError: null,

        statusUpdatingUserId:
          null,

        statusMessage: "",
      };

    default:
      return state;
  }
};

export default UsersReducer;