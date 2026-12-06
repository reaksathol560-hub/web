import { apiRequest, jsonOptions } from "./client.js";

export const getOrders = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/order${query ? `?${query}` : ""}`);
};
export const getOrder = (id) => apiRequest(`/order/${id}`);
export const createOrder = (data) => apiRequest("/order", jsonOptions("POST", data));
export const updateOrder = (id, data) => apiRequest(`/order/${id}`, jsonOptions("PUT", data));
export const deleteOrder = (id) => apiRequest(`/order/${id}`, { method: "DELETE", headers: { Accept: "application/json" } });
export const createOrderItem = (data) => apiRequest("/orderItem", jsonOptions("POST", data));
