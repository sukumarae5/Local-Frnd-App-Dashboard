import {
  call,
  put,
  select,
  takeLatest,
} from "redux-saga/effects";

import axios from "axios";

import {
  LOGIN,
  LOGOUT,
  MYPROFILE,
  REFRESH,
} from "../../Api/LoginApi";

import {
  LOGIN_REQUEST,
  LOGOUT_REQUEST,
  MY_PROFILE_REQUEST,
  REFRESH_TOKEN_REQUEST,
} from "./LoginType";

import {
  loginSuccess,
  loginFailure,
  logoutSuccess,
  logoutFailure,
  myProfileSuccess,
  myProfileFailure,
  refreshTokenSuccess,
  refreshTokenFailure,
} from "./LoginAction";

/* ================================================================ */
/* LOGIN API                                                        */
/* ================================================================ */

const loginApi = (payload) =>
  axios.post(
    LOGIN,
    payload,
    {
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true,
    }
  );

/* ================================================================ */
/* MY PROFILE API                                                   */
/* ================================================================ */

const myProfileApi = (token) =>
  axios.get(
    MYPROFILE,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      withCredentials: true,
    }
  );

/* ================================================================ */
/* REFRESH TOKEN API                                                */
/* ================================================================ */

/* ================================================================ */
/* REFRESH TOKEN API                                                */
/* ================================================================ */

/* ================================================================ */
/* REFRESH TOKEN API                                                */
/* ================================================================ */

const refreshTokenApi = () =>
  axios.post(
    REFRESH,
    {},
    {
      headers: { "Content-Type": "application/json" },
      withCredentials: true, // sends the cookie, no Authorization header at all
    }
  );
/* ================================================================ */
/* LOGOUT API                                                       */
/* ================================================================ */

const logoutApi = (token) =>
  axios.post(
    LOGOUT,
    {},
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      withCredentials: true,
    }
  );

/* ================================================================ */
/* LOGIN                                                            */
/* ================================================================ */

function* handleLogin(action) {
  try {
    const response = yield call(
      loginApi,
      action.payload
    );
console.log(response)
    const result =
      response?.data || {};

    console.log(
      "LOGIN RESPONSE:",
      result
    );

    if (result?.success === false) {
      throw new Error(
        result?.message ||
          "Login failed"
      );
    }

    const accessToken =
      result?.data?.accessToken ||
      result?.data?.token ||
      result?.accessToken ||
      result?.token;

    const refreshToken =
      result?.data?.refreshToken ||
      result?.refreshToken ||
      null;

    const admin =
      result?.data?.admin ||
      result?.data?.user ||
      null;

    if (!accessToken) {
      throw new Error(
        "Access token not received"
      );
    }

    /* Save access token */

    localStorage.setItem(
      "token",
      accessToken
    );

    /* Save refresh token only if backend sends it */

    if (refreshToken) {
      localStorage.setItem(
        "refreshToken",
        refreshToken
      );
    }

    /* Save admin */

    if (admin) {
      localStorage.setItem(
        "user",
        JSON.stringify(admin)
      );
    }

    /* Set axios authorization */

    axios.defaults.headers.common.Authorization =
      `Bearer ${accessToken}`;

    /* Redux success */

  yield put(
  loginSuccess({
    token: accessToken,
    refreshToken: refreshToken, // ✅ add this
    user: admin,
    message: result?.message || "Login successful",
  })
);
  } catch (error) {
    console.error(
      "LOGIN ERROR:",
      error?.response?.data ||
        error?.message ||
        error
    );

    yield put(
      loginFailure(
        error?.response?.data?.message ||
          error?.message ||
          "Login failed"
      )
    );
  }
}

/* ================================================================ */
/* MY PROFILE                                                       */
/* ================================================================ */

function* handleMyProfile() {
  try {
    const reduxToken =
      yield select(
        (state) =>
          state.login?.token
      );

    const localToken =
      localStorage.getItem(
        "token"
      );

    const token =
      reduxToken ||
      localToken;

    if (!token) {
      throw new Error(
        "Authentication token not found"
      );
    }

    const response = yield call(
      myProfileApi,
      token
    );

    const result =
      response?.data || {};

    console.log(
      "PROFILE RESPONSE:",
      result
    );

    if (result?.success === false) {
      throw new Error(
        result?.message ||
          "Failed to fetch profile"
      );
    }

    const profile =
      result?.data?.admin ||
      result?.data?.user ||
      result?.data;

    if (!profile) {
      throw new Error(
        "Profile data not received"
      );
    }

    localStorage.setItem(
      "user",
      JSON.stringify(profile)
    );

    yield put(
      myProfileSuccess(
        profile
      )
    );
  } catch (error) {
    console.error(
      "PROFILE ERROR:",
      error?.response?.data ||
        error?.message ||
        error
    );

    yield put(
      myProfileFailure(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch profile"
      )
    );
  }
}

/* ================================================================ */
/* REFRESH TOKEN                                                    */
/* ================================================================ */

/* ================================================================ */
/* REFRESH TOKEN SAGA                                               */
/* ================================================================ */

function* handleRefreshToken() {
  try {
    const response = yield call(refreshTokenApi);
    const result = response?.data || {};

    if (result?.success === false) {
      throw new Error(result?.message || "Failed to refresh token");
    }

    const newAccessToken =
      result?.data?.accessToken || result?.data?.token ||
      result?.accessToken || result?.token;

    if (!newAccessToken) {
      throw new Error("New access token not received");
    }

    localStorage.setItem("token", newAccessToken);
    axios.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;

    yield put(refreshTokenSuccess({
      token: newAccessToken,
      message: result?.message || "Token refreshed successfully",
    }));
  } catch (error) {
    yield put(refreshTokenFailure(
      error?.response?.data?.message || error?.message || "Failed to refresh token"
    ));
  }
}

/* ================================================================ */
/* LOGOUT                                                           */
/* ================================================================ */

function* handleLogout() {
  try {
    const reduxToken =
      yield select(
        (state) =>
          state.login?.token
      );

    const localToken =
      localStorage.getItem(
        "token"
      );

    const token =
      reduxToken ||
      localToken;

    let response = null;

    if (token) {
      response = yield call(
        logoutApi,
        token
      );
    }

    const result =
      response?.data || {};

    localStorage.removeItem(
      "token"
    );

    localStorage.removeItem(
      "refreshToken"
    );

    localStorage.removeItem(
      "accessToken"
    );

    localStorage.removeItem(
      "user"
    );

    delete axios.defaults
      .headers
      .common
      .Authorization;

    yield put(
      logoutSuccess(
        result?.message ||
          "Logout successful"
      )
    );
  } catch (error) {
    /*
      Even if backend logout fails,
      remove frontend authentication.
    */

    localStorage.removeItem(
      "token"
    );

    localStorage.removeItem(
      "refreshToken"
    );

    localStorage.removeItem(
      "accessToken"
    );

    localStorage.removeItem(
      "user"
    );

    delete axios.defaults
      .headers
      .common
      .Authorization;

    console.error(
      "LOGOUT ERROR:",
      error?.response?.data ||
        error?.message ||
        error
    );

    yield put(
      logoutFailure(
        error?.response?.data?.message ||
          "You have been logged out"
      )
    );
  }
}

/* ================================================================ */
/* LOGIN SAGA                                                       */
/* ================================================================ */

function* LoginSaga() {
  yield takeLatest(
    LOGIN_REQUEST,
    handleLogin
  );

  yield takeLatest(
    MY_PROFILE_REQUEST,
    handleMyProfile
  );

  yield takeLatest(
    REFRESH_TOKEN_REQUEST,
    handleRefreshToken
  );

  yield takeLatest(
    LOGOUT_REQUEST,
    handleLogout
  );
}

export default LoginSaga;