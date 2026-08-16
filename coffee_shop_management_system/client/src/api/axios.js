import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api",
  headers: { "Content-Type": "application/json" },
});

// 1. Request Interceptor (You already have this!)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 2. Response Interceptor (Add this for better UX)
api.interceptors.response.use(
  (response) => response, // Pass through successful responses
  (error) => {
    // If the server returns 401 or 403, the token is likely expired or invalid
    if (
      error.response &&
      (error.response.status === 401 || error.response.status === 403)
    ) {
      console.warn("Session expired. Logging out...");
      alert('Token expire login again')
      localStorage.removeItem("token"); // Clear bad token
      window.location.href = "/login"; // Force redirect to login
    }
    return Promise.reject(error); // Pass the error to the specific component
  },
);

export default api;
