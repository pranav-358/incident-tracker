import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Normalize every API response and error in one place
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const data = error.response?.data;
    const message = data?.errors?.length
      ? data.errors.join(" ")
      : data?.message ||
        "Unable to connect to the server. Make sure the backend is running.";
    return Promise.reject(new Error(message));
  }
);

export const getSummary = () => api.get("/incidents/summary");

export const getIncidents = ({ status, severity, search } = {}) => {
  const params = {};
  if (status && status !== "All") params.status = status;
  if (severity && severity !== "All") params.severity = severity;
  if (search && search.trim()) params.search = search.trim();

  return api.get("/incidents", { params });
};

export const createIncident = (payload) => api.post("/incidents", payload);

export const updateIncident = (id, payload) =>
  api.patch(`/incidents/${id}`, payload);

export const deleteIncident = (id) => api.delete(`/incidents/${id}`);
