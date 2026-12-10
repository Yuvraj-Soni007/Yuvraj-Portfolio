import axios from "axios";

export const apiClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Centralized API response warning logger (avoids Next.js dev error overlay on transient timeouts)
    const errMessage = error.response?.data?.message || error.message || "Unknown error";
    console.warn(`[API Warning] ${errMessage}`);
    return Promise.reject(error);
  }
);
