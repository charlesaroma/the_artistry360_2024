// ─── API Configuration ───
// Base URL for all API requests. Override via .env for different environments.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

/**
 * Centralized fetch wrapper with auth token injection,
 * error normalization, and JSON parsing.
 */
const apiClient = async (endpoint, options = {}) => {
  const token = localStorage.getItem("auth_token");

  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Handle 401 → redirect to login
  if (response.status === 401) {
    localStorage.removeItem("auth_token");
    window.location.href = "/login";
    throw new Error("Session expired. Please log in again.");
  }

  // Parse JSON (or return empty for 204 No Content)
  const data = response.status === 204 ? null : await response.json();

  if (!response.ok) {
    throw new Error(data?.message || `API Error: ${response.status}`);
  }

  return data;
};

export default apiClient;
