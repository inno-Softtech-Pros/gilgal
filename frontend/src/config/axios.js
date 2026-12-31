// frontend/src/config/axios.js
import axios from "axios";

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
// that ever needs to write should move to a dedicated
// auth-aware client explicitly, and not extend this one.
export const publicApiClient = {
  get: (url, config) => publicAxiosInstance.get(url, config)
};

export const isCancel = axios.isCancel;
