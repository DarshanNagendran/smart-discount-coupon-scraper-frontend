import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000",  // ✅ This must match your backend
});

export default api;
