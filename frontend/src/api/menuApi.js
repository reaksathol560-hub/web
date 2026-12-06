import { apiRequest, jsonOptions } from "./client.js";

const endpoint = "/menuItems";
export const getMenuItems = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`${endpoint}${query ? `?${query}` : ""}`);
};
export const createMenuItems = (data) => apiRequest(endpoint, jsonOptions("POST", data));
export const updateMenuItems = (id, data) => apiRequest(`${endpoint}/${id}`, jsonOptions("PUT", data));
export const deleteMenuItems = (id) => apiRequest(`${endpoint}/${id}`, { method: "DELETE", headers: { Accept: "application/json" } });
