import axios from "axios";

const rawBase = (import.meta.env.VITE_ADMIN_API_URL || import.meta.env.VITE_ADMIN_API || "http://localhost:5000").replace(/\/$/, "");
const hasApiSuffix = rawBase.endsWith("/api");

const api = axios.create({
  baseURL: rawBase,
});

const apiPrefix = hasApiSuffix ? "" : "/api";
const loginPath = hasApiSuffix ? "/auth/login" : "/login";
const resourcePath = (segment) => `${apiPrefix}/${segment}`;

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common["x-admin-token"] = token;
  } else {
    delete api.defaults.headers.common["x-admin-token"];
  }
};

export const loginAdmin = (payload) => api.post(loginPath, payload);
export const getStats = () => api.get(resourcePath("stats"));
export const getMovies = () => api.get(resourcePath("movies"));
export const addMovie = (movie) => api.post(resourcePath("movies"), movie);

export default api;
