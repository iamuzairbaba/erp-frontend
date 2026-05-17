import axios from "axios";
import { useAuthStore } from "../store/auth-store.js";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const message = error.response?.data?.message || error.message || "Request failed";

    if (error.response?.status === 401) {
      useAuthStore.getState().clearSession();
    }

    return Promise.reject(new Error(message));
  },
);

export async function apiFetch(path, options = {}) {
  const response = await apiClient.request({
    url: path,
    method: options.method || "GET",
    data: options.body ? JSON.parse(options.body) : options.data,
    params: options.params,
    headers: options.headers,
  });

  return response.data;
}
