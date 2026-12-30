import {
  call,
  put,
  takeLatest,
} from "redux-saga/effects";

import axios from "axios";

import {
  USERS,
  ADDUSERS,
  DELETEUSERS,
  EDITUSERS,
  STATUSUSERS,
} from "../../api/UsersApi";

import {
  USERS_FETCH_REQUEST,
  USERS_ADD_REQUEST,
  USERS_DELETE_REQUEST,
  USERS_EDIT_FETCH_REQUEST,
  USERS_EDIT_REQUEST,
  USERS_STATUS_REQUEST,
} from "./UsersType";

import {
  usersFetchSuccess,
  usersFetchFailure,

  usersAddSuccess,
  usersAddFailure,

  usersDeleteSuccess,
  usersDeleteFailure,

  usersEditFetchSuccess,
  usersEditFetchFailure,

  usersEditSuccess,
  usersEditFailure,

  usersStatusSuccess,
  usersStatusFailure,
} from "./UsersAction";

/* ========================================================= */
/* API FUNCTIONS                                             */
/* ========================================================= */

/* ========================================================= */
/* FETCH USERS                                               */
/* ========================================================= */

const fetchUsersApi = () =>
  axios.get(USERS, { params: { limit: 100 } });

/* ========================================================= */
/* ADD USER                                                  */
/* ========================================================= */

const addUserApi = (
  payload
) =>
  axios.post(
    ADDUSERS,
    // the backend rejects empty strings, so leave blank fields out
    Object.fromEntries(
      Object.entries(payload).filter(([, value]) => value !== "")
    )
  );

/* ========================================================= */
/* DELETE USER                                               */
/* ========================================================= */

const deleteUserApi = (
  userId
) => {
  const url =
    `${DELETEUSERS}${userId}`;

  console.log(
    "DELETE USER API URL:",
    url
  );

  return axios.delete(
    url
  );
};

/* ========================================================= */
/* FETCH EDIT USER                                           */
/* ========================================================= */

const fetchEditUserApi = (
  userId
) =>
  axios.get(
    `${EDITUSERS}${userId}`
  );

/* ========================================================= */
/* UPDATE USER                                               */
/* ========================================================= */

const updateUserApi = ({
  userId,
  data,
}) =>
  axios.put(
    `${EDITUSERS}${userId}`,
    data
  );

/* ========================================================= */
/* STATUS API                                                */
/* ========================================================= */

const updateUserStatusApi = ({
  userId,
  status,
  reason = "",
}) => {
  const url =
    `${STATUSUSERS}${userId}/status`;

  const trimmedReason =
    typeof reason ===
    "string"
      ? reason.trim()
      : "";

  const normalizedStatus =
    String(
      status || ""
    )
      .trim()
      .toLowerCase();

  const needsReason =
    normalizedStatus ===
      "suspended" ||
    normalizedStatus ===
      "blocked";

  const payload = {
    status,

    ...(needsReason
      ? {
          reason:
            trimmedReason,
        }
      : {}),
  };

  console.log(
    "STATUS API URL:",
    url
  );

  console.log(
    "STATUS:",
    status
  );

  console.log(
    "REASON:",
    trimmedReason
  );

  console.log(
    "FINAL STATUS API PAYLOAD:",
    JSON.stringify(
      payload
    )
  );

  return axios.patch(
    url,
    payload,
    {
      headers: {
        "Content-Type":
          "application/json",
      },
    }
  );
};

/* ========================================================= */
/* HELPERS                                                   */
/* ========================================================= */

const extractUsers = (
  responseData
) => {
  let users = [];

  if (
    Array.isArray(
      responseData
    )
  ) {
    users =
      responseData;
  } else if (
    Array.isArray(
      responseData?.data
    )
  ) {
    users =
      responseData.data;
  } else if (
    Array.isArray(
      responseData?.data
        ?.users
    )
  ) {
    users =
      responseData.data
        .users;
  } else if (
    Array.isArray(
      responseData?.users
    )
  ) {
    users =
      responseData.users;
  } else if (
    Array.isArray(
      responseData?.results
    )
  ) {
    users =
      responseData.results;
  }

  const totalItems =
    responseData
      ?.totalItems ??
    responseData?.total ??
    responseData?.count ??
    responseData?.data
      ?.totalItems ??
    responseData?.data
      ?.total ??
    responseData?.data
      ?.count ??
    users.length;

  return {
    users,
    totalItems,
  };
};

const extractSingleUser = (
  responseData
) =>
  responseData?.data
    ?.user ??
  responseData?.user ??
  responseData?.data ??
  responseData;

/* ========================================================= */
/* FETCH USERS                                               */
/* ========================================================= */

function* handleFetchUsers() {
  try {
    const response =
      yield call(
        fetchUsersApi
      );

    const formattedData =
      extractUsers(
        response.data
      );

    yield put(
      usersFetchSuccess({
        users:
          formattedData
            .users,

        totalItems:
          formattedData
            .totalItems,
      })
    );
  } catch (error) {
    yield put(
      usersFetchFailure(
        error?.response
          ?.data?.message ||
        error?.response
          ?.data?.error ||
        error?.message ||
        "Failed to fetch users"
      )
    );
  }
}

/* ========================================================= */
/* ADD USER                                                  */
/* ========================================================= */

function* handleAddUser(
  action
) {
  try {
    const response =
      yield call(
        addUserApi,
        action.payload
      );

    const backendUser =
      response?.data
        ?.data?.user ??
      response?.data
        ?.user ??
      response?.data
        ?.data ??
      response?.data;

    yield put(
      usersAddSuccess({
        ...action.payload,

        ...(
          backendUser &&
          typeof backendUser ===
            "object" &&
          !Array.isArray(
            backendUser
          )
            ? backendUser
            : {}
        ),
      })
    );
  } catch (error) {
    yield put(
      usersAddFailure(
        error?.response
          ?.data?.message ||
        error?.message ||
        "Failed to add user"
      )
    );
  }
}

/* ========================================================= */
/* DELETE USER                                               */
/* ========================================================= */

function* handleDeleteUser(
  action
) {
  try {
    const userId =
      action.payload;

    if (!userId) {
      throw new Error(
        "User ID is required"
      );
    }

    console.log(
      "DELETE USER ID:",
      userId
    );

    const response =
      yield call(
        deleteUserApi,
        userId
      );

    console.log(
      "DELETE USER RESPONSE:",
      response.data
    );

    const message =
      response?.data
        ?.message ||
      response?.data
        ?.data?.message ||
      "User deleted successfully";

    yield put(
      usersDeleteSuccess({
        userId,

        message,

        response:
          response.data,
      })
    );
  } catch (error) {
    console.log(
      "DELETE USER ERROR:",
      error?.response
        ?.data ||
        error
    );

    const errorMessage =
      error?.response
        ?.data
        ?.details?.[0] ||
      error?.response
        ?.data?.message ||
      error?.response
        ?.data?.error ||
      error?.message ||
      "Failed to delete user";

    yield put(
      usersDeleteFailure(
        errorMessage
      )
    );
  }
}

/* ========================================================= */
/* GET EDIT USER                                             */
/* ========================================================= */

function* handleFetchEditUser(
  action
) {
  try {
    const userId =
      action.payload;

    const response =
      yield call(
        fetchEditUserApi,
        userId
      );

    const user =
      extractSingleUser(
        response.data
      );

    yield put(
      usersEditFetchSuccess({
        userId,
        user,
      })
    );
  } catch (error) {
    yield put(
      usersEditFetchFailure(
        error?.response
          ?.data?.message ||
        error?.response
          ?.data?.error ||
        error?.message ||
        "Failed to load user details"
      )
    );
  }
}

/* ========================================================= */
/* EDIT USER                                                 */
/* ========================================================= */

function* handleEditUser(
  action
) {
  try {
    const {
      userId,
      data,
    } =
      action.payload;

    const response =
      yield call(
        updateUserApi,
        {
          userId,
          data,
        }
      );

    const backendUser =
      extractSingleUser(
        response.data
      );

    const updatedUser =
      backendUser &&
      typeof backendUser ===
        "object" &&
      !Array.isArray(
        backendUser
      )
        ? {
            ...data,
            ...backendUser,
          }
        : data;

    const message =
      response?.data
        ?.message ||
      response?.data
        ?.data?.message ||
      "User updated successfully";

    yield put(
      usersEditSuccess({
        userId,

        user:
          updatedUser,

        message,
      })
    );
  } catch (error) {
    yield put(
      usersEditFailure(
        error?.response
          ?.data?.message ||
        error?.response
          ?.data?.error ||
        error?.message ||
        "Failed to update user"
      )
    );
  }
}

/* ========================================================= */
/* UPDATE USER STATUS                                        */
/* ========================================================= */

function* handleUserStatus(
  action
) {
  try {
    console.log(
      "FULL STATUS ACTION:",
      action
    );

    console.log(
      "FULL STATUS ACTION PAYLOAD:",
      action.payload
    );

    const {
      userId,
      status,
      reason = "",
    } =
      action.payload ||
      {};

    const trimmedReason =
      typeof reason ===
      "string"
        ? reason.trim()
        : "";

    const normalizedStatus =
      String(
        status || ""
      )
        .trim()
        .toLowerCase();

    /* ===================================================== */
    /* VALIDATION                                            */
    /* ===================================================== */

    if (!userId) {
      throw new Error(
        "User ID is required"
      );
    }

    if (!status) {
      throw new Error(
        "Status is required"
      );
    }

    /*
     * Backend requires reason for
     * Suspend and Block.
     */

    if (
      (
        normalizedStatus ===
          "suspended" ||
        normalizedStatus ===
          "blocked"
      ) &&
      !trimmedReason
    ) {
      throw new Error(
        "A reason is required to suspend or block a user"
      );
    }

    console.log(
      "STATUS USER ID:",
      userId
    );

    console.log(
      "STATUS VALUE:",
      status
    );

    console.log(
      "STATUS REASON:",
      trimmedReason
    );

    /* ===================================================== */
    /* API CALL                                              */
    /* ===================================================== */

    const response =
      yield call(
        updateUserStatusApi,
        {
          userId,
          status,

          reason:
            trimmedReason,
        }
      );

    console.log(
      "STATUS RESPONSE:",
      response.data
    );

    /* ===================================================== */
    /* BACKEND USER                                          */
    /* ===================================================== */

    const backendUser =
      response?.data
        ?.data?.user ??
      response?.data
        ?.user ??
      response?.data
        ?.data ??
      null;

    /* ===================================================== */
    /* MESSAGE                                               */
    /* ===================================================== */

    const message =
      response?.data
        ?.message ||
      response?.data
        ?.data?.message ||
      "User status updated successfully";

    /* ===================================================== */
    /* SUCCESS                                               */
    /* ===================================================== */

    yield put(
      usersStatusSuccess({
        userId,
        status,

        reason:
          trimmedReason,

        user:
          backendUser &&
          typeof backendUser ===
            "object" &&
          !Array.isArray(
            backendUser
          )
            ? backendUser
            : null,

        message,
      })
    );
  } catch (error) {
    console.log(
      "STATUS ERROR:",
      error?.response
        ?.data ||
        error
    );

    console.log(
      "STATUS VALIDATION DETAILS:",
      error?.response
        ?.data?.details
    );

    const errorMessage =
      error?.response
        ?.data
        ?.details?.[0] ||
      error?.response
        ?.data?.message ||
      error?.response
        ?.data?.error ||
      error?.message ||
      "Failed to update user status";

    yield put(
      usersStatusFailure(
        errorMessage
      )
    );
  }
}

/* ========================================================= */
/* WATCHER                                                   */
/* ========================================================= */

function* UsersSaga() {
  yield takeLatest(
    USERS_FETCH_REQUEST,
    handleFetchUsers
  );

  yield takeLatest(
    USERS_ADD_REQUEST,
    handleAddUser
  );

  yield takeLatest(
    USERS_DELETE_REQUEST,
    handleDeleteUser
  );

  yield takeLatest(
    USERS_EDIT_FETCH_REQUEST,
    handleFetchEditUser
  );

  yield takeLatest(
    USERS_EDIT_REQUEST,
    handleEditUser
  );

  yield takeLatest(
    USERS_STATUS_REQUEST,
    handleUserStatus
  );
}

export default UsersSaga;