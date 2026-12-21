import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VIE_API_URL || "http://localhost:5000/api/incidents",
  timeout: 10000,
});

export const fetchIncidents = (params = {}) => API.get("/", { params });
export const fetchStats = () => API.get("/stats");
export const createIncident = (data) => API.post("/", data);
export const updateIncident = (id, data) => API.patch(`/${id}`, data);
export const deleteIncident = (id) => API.delete(`/${id}`);