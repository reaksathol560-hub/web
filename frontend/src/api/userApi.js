import { apiRequest, jsonOptions } from "./client.js";

export const getMe = () => apiRequest("/me");

export const getUsers = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/users${query ? `?${query}` : ""}`);
};

export const createUser = (data) => apiRequest("/users", jsonOptions("POST", data));

export const updateUser = (id, data) => apiRequest(`/users/${id}`, jsonOptions("PUT", data));

export const deleteUser = (id) =>
  apiRequest(`/users/${id}`, { method: "DELETE", headers: { Accept: "application/json" } });
