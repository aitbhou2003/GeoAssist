
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});


api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;

    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      data.message = data.errors
        .map((item) => item.message)
        .filter(Boolean)
        .join(" · ");
    }

    return Promise.reject(error);
  },
);

export default api;
