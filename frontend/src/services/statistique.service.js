import api from "./api";

export async function getSectorStatistics(filters = {}) {
  const response = await api.get("/statistiques/secteurs", {
    params: filters,
  });
  return response.data;
}