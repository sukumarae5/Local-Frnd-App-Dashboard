import {
  LOGIN_REQUEST,
  LOGIN_SUCCESS,
  LOGIN_FAILURE,
  CLEAR_LOGIN_ERROR,
  CLEAR_LOGIN_SUCCESS,

  LOGOUT_REQUEST,
  LOGOUT_SUCCESS,
  LOGOUT_FAILURE,
  CLEAR_LOGOUT_MESSAGE,

  MY_PROFILE_REQUEST,
  MY_PROFILE_SUCCESS,
  MY_PROFILE_FAILURE,

  REFRESH_TOKEN_REQUEST,
  REFRESH_TOKEN_SUCCESS,
  REFRESH_TOKEN_FAILURE,
  CLEAR_REFRESH_MESSAGE,
} from "./LoginType";

/* ================= LOGIN ================= */

export const loginRequest = (credentials) => ({
  type: LOGIN_REQUEST,
  payload: credentials,
});

export const loginSuccess = (data) => ({
  type: LOGIN_SUCCESS,
  payload: data,
});

export const loginFailure = (error) => ({
  type: LOGIN_FAILURE,
  payload: error,
});

export const clearLoginError = () => ({
  type: CLEAR_LOGIN_ERROR,
});

export const clearLoginSuccess = () => ({
  type: CLEAR_LOGIN_SUCCESS,
});

/* ================= LOGOUT ================= */

export const logoutRequest = () => ({
  type: LOGOUT_REQUEST,
});

export const logoutSuccess = (message) => ({
  type: LOGOUT_SUCCESS,
  payload: message,
});

export const logoutFailure = (message) => ({
  type: LOGOUT_FAILURE,
  payload: message,
});

export const clearLogoutMessage = () => ({
  type: CLEAR_LOGOUT_MESSAGE,
});

/* ================= PROFILE ================= */

export const myProfileRequest = () => ({
  type: MY_PROFILE_REQUEST,
});

export const myProfileSuccess = (profile) => ({
  type: MY_PROFILE_SUCCESS,
  payload: profile,
});

export const myProfileFailure = (error) => ({
  type: MY_PROFILE_FAILURE,
  payload: error,
});

/* ================= REFRESH TOKEN ================= */

export const refreshTokenRequest = () => ({
  type: REFRESH_TOKEN_REQUEST,
});

export const refreshTokenSuccess = (data) => ({
  type: REFRESH_TOKEN_SUCCESS,
  payload: data,
});

export const refreshTokenFailure = (error) => ({
  type: REFRESH_TOKEN_FAILURE,
  payload: error,
});

export const clearRefreshMessage = () => ({
  type: CLEAR_REFRESH_MESSAGE,
});
