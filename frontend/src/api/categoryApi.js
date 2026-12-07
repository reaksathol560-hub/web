import { apiRequest, jsonOptions } from "./client.js";

export const getCategories = () => apiRequest("/categories");
export const getCategory = (id) => apiRequest(`/categories/${id}`);
export const createCategories = (name) => apiRequest("/categories", jsonOptions("POST", { name }));
export const updateCategories = (id, name) => apiRequest(`/categories/${id}`, jsonOptions("PUT", { name }));
export const deleteCategories = (id) => apiRequest(`/categories/${id}`, { method: "DELETE", headers: { Accept: "application/json" } });
