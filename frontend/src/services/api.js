
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8000/api",

  timeout: 30000,

  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,

  (error) => {
    const detail = error.response?.data?.detail;

    const message =
      typeof detail === "string"
        ? detail
        : error.code === "ECONNABORTED"
          ? "Request timed out. Please try again."
          : error.message || "Something went wrong.";

    return Promise.reject(new Error(message));
  }
);

export default api;
