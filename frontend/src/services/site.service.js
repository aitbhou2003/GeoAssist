
import api from "./api";

export async function getMySites() {
  const response = await api.get("/sites");

  return response.data;
}


export async function createSite(siteData) {
  const response = await api.post("/sites", siteData);
  return response.data;
}

export async function updateSite(id, siteData) {
  const response = await api.patch(`/sites/${id}`, siteData);
  return response.data;
}

  