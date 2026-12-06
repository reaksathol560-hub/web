const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.set("Accept", "application/json");
  const token = localStorage.getItem("auth_token");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, { ...options, headers });
  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json") ? await response.json() : await response.text();

  if (!response.ok) {
    const validation = body?.errors ? Object.values(body.errors).flat().join(" ") : "";
    throw new Error(validation || body?.message || body?.error || `Request failed (${response.status})`);
  }
  return body;
}

export const jsonOptions = (method, data) => ({
  method,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  body: JSON.stringify(data),
});

export const getList = (body) => Array.isArray(body) ? body : (body?.data || []);
export const getEntity = (body, key) => body?.[key] ?? body?.data?.[key] ?? body?.data ?? body;
