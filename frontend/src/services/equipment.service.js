import api from "./api";

export async function getEquipmentBySite(siteId) {
  const response = await api.get("/equipements", { params: { site: siteId } });
  return response.data;
}

export async function createEquipment(equipmentData) {
  const response = await api.post("/equipements", equipmentData);
  return response.data;
}

export async function updateEquipment(id, equipmentData) {
  const response = await api.patch(`/equipements/${id}`, equipmentData);
  return response.data;
}

export async function deleteEquipment(id) {
  const response = await api.delete(`/equipements/${id}`);
  return response.data;
}
