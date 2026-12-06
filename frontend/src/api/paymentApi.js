import { apiRequest, jsonOptions } from "./client.js";

const endpoint = "/payment";
export const getPayments = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`${endpoint}${query ? `?${query}` : ""}`);
};
export const createPayment = (data) => apiRequest(endpoint, jsonOptions("POST", data));
export const updatePayment = (id, data) => apiRequest(`${endpoint}/${id}`, jsonOptions("PUT", data));
export const deletePayment = (id) => apiRequest(`${endpoint}/${id}`, { method: "DELETE", headers: { Accept: "application/json" } });
