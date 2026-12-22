import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  loginRequest,
  logoutRequest,
  clearLoginError,
} from "../Features/Login/LoginAction";

const useAuth = () => {
  const dispatch = useDispatch();

  const {
    user = null,
    token = null,
    loading = false,
    error = null,
    isAuthenticated = false,
    logoutLoading = false,
    logoutMessage = null,
    logoutError = null,
  } = useSelector(
    (state) => state.login || {}
  );

  const login = (email, password) => {
    dispatch(
      loginRequest({
        email,
        password,
      })
    );
  };

  const logout = () => {
    dispatch(
      logoutRequest()
    );
  };

  const clearError = () => {
    dispatch(
      clearLoginError()
    );
  };

  return {
    // Keep both names available
    user,
    admin: user,

    token,
    loading,
    error,
    isAuthenticated,

    logoutLoading,
    logoutMessage,
    logoutError,

    login,
    logout,
    clearError,
  };
};

export default useAuth;