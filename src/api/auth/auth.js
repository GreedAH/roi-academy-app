import { api } from "../api";

// Resolves to { token, user }
export const loginRequest = (email, password) =>
  api("/auth/login", { method: "POST", body: { email, password } });
