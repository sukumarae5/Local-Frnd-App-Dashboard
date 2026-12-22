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

const getStoredUser = () => {
  try {
    const user = localStorage.getItem("user");

    return user
      ? JSON.parse(user)
      : null;
  } catch {
    return null;
  }
};

const storedToken =
  localStorage.getItem("token");

const storedUser =
  getStoredUser();

const initialState = {
  user: storedUser,
  token: storedToken || null,
  refreshToken: localStorage.getItem("refreshToken") || null, // ✅ add this

  loading: false,
  error: null,
  successMessage: null,
  isAuthenticated: Boolean(storedToken),

  logoutLoading: false,
  logoutMessage: null,
  logoutError: null,

  profile: storedUser,
  profileLoading: false,
  profileError: null,

  refreshLoading: false,
  refreshMessage: null,
  refreshError: null,
};

const LoginReducer = (
  state = initialState,
  action
) => {
  switch (action.type) {
    /* ================= LOGIN ================= */

    case LOGIN_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
        successMessage: null,
      };

  case LOGIN_SUCCESS:
  return {
    ...state,
    loading: false,
    error: null,
    user: action.payload.user,
    profile: action.payload.user,
    token: action.payload.token,
    refreshToken: action.payload.refreshToken || state.refreshToken, // ✅ add this
    successMessage: action.payload.message,
    isAuthenticated: true,
  };
    case LOGIN_FAILURE:
      return {
        ...state,

        loading: false,

        user: null,
        profile: null,
        token: null,

        error: action.payload,
        successMessage: null,

        isAuthenticated: false,
      };

    case CLEAR_LOGIN_ERROR:
      return {
        ...state,
        error: null,
      };

    case CLEAR_LOGIN_SUCCESS:
      return {
        ...state,
        successMessage: null,
      };

    /* ================= LOGOUT ================= */

    case LOGOUT_REQUEST:
      return {
        ...state,

        logoutLoading: true,
        logoutError: null,
        logoutMessage: null,
      };

    case LOGOUT_SUCCESS:
      return {
        ...state,

        user: null,
        profile: null,
        token: null,

        loading: false,
        error: null,
        successMessage: null,

        logoutLoading: false,
        logoutError: null,
        logoutMessage:
          action.payload,

        profileLoading: false,
        profileError: null,

        refreshLoading: false,
        refreshMessage: null,
        refreshError: null,

        isAuthenticated: false,
      };

    case LOGOUT_FAILURE:
      return {
        ...state,

        user: null,
        profile: null,
        token: null,

        loading: false,
        successMessage: null,

        logoutLoading: false,
        logoutError:
          action.payload,

        profileLoading: false,

        refreshLoading: false,

        isAuthenticated: false,
      };

    case CLEAR_LOGOUT_MESSAGE:
      return {
        ...state,

        logoutMessage: null,
        logoutError: null,
      };

    /* ================= PROFILE ================= */

    case MY_PROFILE_REQUEST:
      return {
        ...state,

        profileLoading: true,
        profileError: null,
      };

    case MY_PROFILE_SUCCESS:
      return {
        ...state,

        profileLoading: false,
        profileError: null,

        profile:
          action.payload,

        user:
          action.payload,
      };

    case MY_PROFILE_FAILURE:
      return {
        ...state,

        profileLoading: false,
        profileError:
          action.payload,
      };

    /* ================= REFRESH TOKEN ================= */

    case REFRESH_TOKEN_REQUEST:
      return {
        ...state,

        refreshLoading: true,
        refreshMessage: null,
        refreshError: null,
      };

  case REFRESH_TOKEN_SUCCESS:
  return {
    ...state,
    token: action.payload.token,
    refreshToken: action.payload.refreshToken || state.refreshToken, // ✅ add this (in case backend rotates it)
    refreshLoading: false,
    refreshMessage: action.payload.message,
    refreshError: null,
    isAuthenticated: true,
  };

    case REFRESH_TOKEN_FAILURE:
      return {
        ...state,

        refreshLoading: false,

        refreshMessage: null,

        refreshError:
          action.payload,
      };

    case CLEAR_REFRESH_MESSAGE:
      return {
        ...state,

        refreshMessage: null,
        refreshError: null,
      };

    default:
      return state;
  }
};

export default LoginReducer;