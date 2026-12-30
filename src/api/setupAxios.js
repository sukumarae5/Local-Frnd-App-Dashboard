import axios from "axios";

// Sends the saved admin token on every request, including after a page reload.
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const isBackend = String(config.url).startsWith(process.env.REACT_APP_API);
  if (token && isBackend) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Access tokens last one day. On a 401, renew once with the refresh cookie and retry;
// if that fails, clear the old session and go back to the login page.
let renewing = null;

const renewToken = () => {
  renewing =
    renewing ||
    axios
      .post(`${process.env.REACT_APP_API}/api/auth/refresh`, {}, { withCredentials: true })
      .then((res) => {
        const token = res.data?.data?.accessToken;
        localStorage.setItem("token", token);
        axios.defaults.headers.common.Authorization = `Bearer ${token}`;
        return token;
      })
      .finally(() => {
        renewing = null;
      });
  return renewing;
};

axios.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error;
  const url = String(config?.url);
  const skip =
    response?.status !== 401 ||
    config.retried ||
    !url.startsWith(process.env.REACT_APP_API) ||
    url.includes("/api/auth/");
  if (skip) return Promise.reject(error);

  try {
    await renewToken();
  } catch {
    ["token", "refreshToken", "user"].forEach((key) => localStorage.removeItem(key));
    window.location.assign("/login");
    return Promise.reject(error);
  }
  return axios({ ...config, retried: true });
});
