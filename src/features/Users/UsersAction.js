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

/* ========================================================= */
/* FETCH USERS                                               */
/* ========================================================= */

export const usersFetchRequest = () => ({
  type: USERS_FETCH_REQUEST,
});

export const usersFetchSuccess = (
  payload
) => ({
  type: USERS_FETCH_SUCCESS,
  payload,
});

export const usersFetchFailure = (
  error
) => ({
  type: USERS_FETCH_FAILURE,
  payload: error,
});

/* ========================================================= */
/* ADD USER                                                  */
/* ========================================================= */

export const usersAddRequest = (
  payload
) => ({
  type: USERS_ADD_REQUEST,
  payload,
});

export const usersAddSuccess = (
  payload
) => ({
  type: USERS_ADD_SUCCESS,
  payload,
});

export const usersAddFailure = (
  error
) => ({
  type: USERS_ADD_FAILURE,
  payload: error,
});

export const usersAddReset = () => ({
  type: USERS_ADD_RESET,
});

/* ========================================================= */
/* DELETE USER                                               */
/* ========================================================= */

export const usersDeleteRequest = (
  userId
) => {
  console.log(
    "DELETE USER ACTION ID:",
    userId
  );

  return {
    type:
      USERS_DELETE_REQUEST,

    payload:
      userId,
  };
};

export const usersDeleteSuccess = (
  payload
) => ({
  type:
    USERS_DELETE_SUCCESS,

  payload,
});

export const usersDeleteFailure = (
  error
) => ({
  type:
    USERS_DELETE_FAILURE,

  payload:
    error,
});

export const usersDeleteReset = () => ({
  type:
    USERS_DELETE_RESET,
});

/* ========================================================= */
/* GET USER FOR EDIT                                         */
/* ========================================================= */

export const usersEditFetchRequest = (
  userId
) => ({
  type:
    USERS_EDIT_FETCH_REQUEST,

  payload:
    userId,
});

export const usersEditFetchSuccess = (
  payload
) => ({
  type:
    USERS_EDIT_FETCH_SUCCESS,

  payload,
});

export const usersEditFetchFailure = (
  error
) => ({
  type:
    USERS_EDIT_FETCH_FAILURE,

  payload:
    error,
});

/* ========================================================= */
/* UPDATE USER                                               */
/* ========================================================= */

export const usersEditRequest = ({
  userId,
  data,
}) => ({
  type:
    USERS_EDIT_REQUEST,

  payload: {
    userId,
    data,
  },
});

export const usersEditSuccess = (
  payload
) => ({
  type:
    USERS_EDIT_SUCCESS,

  payload,
});

export const usersEditFailure = (
  error
) => ({
  type:
    USERS_EDIT_FAILURE,

  payload:
    error,
});

export const usersEditReset = () => ({
  type:
    USERS_EDIT_RESET,
});

/* ========================================================= */
/* UPDATE USER STATUS                                        */
/* ========================================================= */

export const usersStatusRequest = ({
  userId,
  status,
  reason = "",
}) => {
  const payload = {
    userId,
    status,
    reason,
  };

  console.log(
    "USERS STATUS ACTION PAYLOAD:",
    payload
  );

  return {
    type:
      USERS_STATUS_REQUEST,

    payload,
  };
};

export const usersStatusSuccess = (
  payload
) => ({
  type:
    USERS_STATUS_SUCCESS,

  payload,
});

export const usersStatusFailure = (
  error
) => ({
  type:
    USERS_STATUS_FAILURE,

  payload:
    error,
});

export const usersStatusReset = () => ({
  type:
    USERS_STATUS_RESET,
});