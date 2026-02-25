import axios from "axios";

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

/**
 * Setup axios interceptor to automatically refresh access token on 401 errors
 * This should be called once when the app initializes
 */
export const setupAxiosInterceptors = () => {
  // Request interceptor - ensure cookies are sent with every request
  axios.interceptors.request.use(
    (config) => {
      config.withCredentials = true;
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor - handle token refresh on 401
  axios.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      // If error is 401 and we haven't retried yet
      // Exclude auth endpoints from auto-refresh
      const isAuthEndpoint =
        originalRequest.url === `${API_URL}/api/auth/login` ||
        originalRequest.url === `${API_URL}/api/auth/refresh-token` ||
        originalRequest.url === `${API_URL}/api/auth/info` ||
        originalRequest.url === `${API_URL}/api/auth/logout`;

      if (
        error.response?.status === 401 &&
        !originalRequest._retry &&
        !isAuthEndpoint
      ) {
        if (isRefreshing) {
          // If already refreshing, queue this request
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then(() => {
              return axios(originalRequest);
            })
            .catch((err) => {
              return Promise.reject(err);
            });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          // Try to refresh the access token
          const response = await axios.post(
            `${API_URL}/api/auth/refresh-token`,
            {},
            { withCredentials: true }
          );

          if (response.data.success) {
            processQueue(null, response.data.data?.accessToken);
            // Retry the original request
            return axios(originalRequest);
          } else {
            processQueue(new Error("Token refresh failed"), null);
            // Redirect to login only if not already on login page
            if (window.location.pathname !== "/login") {
              window.location.href = "/login";
            }
            return Promise.reject(error);
          }
        } catch (refreshError) {
          processQueue(refreshError, null);
          // Refresh failed, redirect to login only if not already on login page
          if (window.location.pathname !== "/login") {
            window.location.href = "/login";
          }
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    }
  );
};
