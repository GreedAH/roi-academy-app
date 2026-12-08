const BASE_URL = import.meta.env.VITE_BASE_URL;

export const TOKEN_KEY = "token";
export function getCourses() {
  return api("/api/courses");
}

// Reusable request helper for every backend call.
// api("/api/auth/login", { method: "POST", body: { email, password } })
// Sends JSON, attaches the stored JWT, and throws an Error (with .status) on a non-2xx response.
export async function api(path, { method = "GET", body, headers } = {}) {
  const token = localStorage.getItem(TOKEN_KEY);

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw Object.assign(new Error(data?.message || "Something went wrong"), {
      status: res.status,
    });
  }

  return data;
}
