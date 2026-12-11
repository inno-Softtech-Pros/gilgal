// frontend/src/config/axios.js
import axios from "axios";
import { fetchAuthSession } from "aws-amplify/auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ── Public client (primary, used by all current pages) ─────────────────
// For /public/* routes. No interceptors — no session lookup, no token,
// no 401/refresh/redirect logic, since visitors never have a Cognito
// session. Rate limiting/abuse protection is an infra concern (API
// Gateway/WAF), tracked separately — not something this file can provide.
const publicAxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: false,
  timeout: 10000
});

// Only GET is exposed — public routes are read-only by design. A page
// that ever needs to write should move to apiClient (or a dedicated
// auth-aware client) explicitly, not extend this one.
export const publicApiClient = {
  get: (url, config) => publicAxiosInstance.get(url, config)
};

// ── Authenticated client (for future auth work) ─────────────────────────
// Attaches a Cognito token when a session exists, refreshes once on 401,
// redirects to /coming-soon if refresh fails. Not currently used anywhere.
const apiClient = axios.create({ baseURL: BASE_URL });

apiClient.interceptors.request.use(async (config) => {
  try {
    const session = await fetchAuthSession();
    const token = session.tokens?.idToken?.toString();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // No active session — send request without token
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const session = await fetchAuthSession({ forceRefresh: true });
        const newToken = session.tokens?.idToken?.toString();

        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        return apiClient(originalRequest);
      } catch (refreshError) {
        window.location.href = "/coming-soon";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const isCancel = axios.isCancel;

export default apiClient;
