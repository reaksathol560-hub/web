import { apiRequest } from "./client.js";
export const getUsers = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/users${query ? `?${query}` : ""}`);
};
