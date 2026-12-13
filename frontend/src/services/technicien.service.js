import api from "./api";

export async function updateMyPosition(location) {
  const response = await api.patch("/techniciens/me/position", { location });
  return response.data;
}

export async function updateMyAvailability(disponible) {
  const response = await api.patch("/techniciens/me/disponibilite", {
    disponible,
  });
  return response.data;
}