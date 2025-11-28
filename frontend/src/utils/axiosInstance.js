import axios from "axios";
import { BASE_URL } from "./apiPath";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// =============================
// REQUEST INTERCEPTOR
// =============================
axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("token");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// =============================
// RESPONSE INTERCEPTOR (FIXED)
// =============================
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const status = error.response.status;

      // ❌ Unauthorized → Auto redirect to login
      if (status === 401) {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }

      // ❌ Server error
      if (status === 500) {
        console.error("Server error, please try again later");
      }
    } else if (error.code === "ECONNABORTED") {
      console.error("Request timeout, please try again");
    } else {
      console.error("Network error");
    }

    return Promise.reject(error);
  }
);
export default axiosInstance;
