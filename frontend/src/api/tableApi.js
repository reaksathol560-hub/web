import { apiRequest, jsonOptions } from "./client.js";

export const getTables = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/tables${query ? `?${query}` : ""}`);
};
export const createTable = (data) => apiRequest("/tables", jsonOptions("POST", data));
export const updateTable = (id, data) => apiRequest(`/tables/${id}`, jsonOptions("PUT", data));
export const deleteTable = (id) => apiRequest(`/tables/${id}`, { method: "DELETE", headers: { Accept: "application/json" } });
