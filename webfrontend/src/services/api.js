import axios from "axios";

const API = axios.create({
  baseURL:
    import.meta.env.VITE_BACKENDURL || "http://localhost:4000",
});

API.interceptors.request.use(
  (config) => {
    if (config.publicCatalog && config.method === "get") return config;
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;