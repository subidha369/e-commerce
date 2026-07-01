import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL, // Use the backend URL from environment variables
  withCredentials: true, // sends cookie on every request
});

export default api;