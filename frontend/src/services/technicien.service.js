import api from "./api";

export async function updateMyPosition(location) {
  const response = await api.patch("/techniciens/me/position", { location });
  return response.data;
}