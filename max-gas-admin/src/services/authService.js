import api from "./api";

export async function login(phone, password) {
  const { data } = await api.post("/api/auth/login/", { phone, password });
  localStorage.setItem("access_token", data.access);
  localStorage.setItem("refresh_token", data.refresh);
  return data;
}

export async function getProfile() {
  const { data } = await api.get("/api/auth/profile/");
  return data;
}

export function logout() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
}
