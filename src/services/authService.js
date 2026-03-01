import apiClient from "./apiClient";

// ─── Authentication ───

export const loginUser = (credentials) =>
  apiClient("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

export const signupUser = (userData) =>
  apiClient("/auth/signup", {
    method: "POST",
    body: JSON.stringify(userData),
  });

export const forgotPassword = (email) =>
  apiClient("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

export const getCurrentUser = () => apiClient("/auth/me");

export const logoutUser = () => {
  localStorage.removeItem("auth_token");
  window.location.href = "/login";
};
