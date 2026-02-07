import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  headers: {
    // This header skips the Ngrok warning page for API calls
    "ngrok-skip-browser-warning": "true",
  },
});

export default api;