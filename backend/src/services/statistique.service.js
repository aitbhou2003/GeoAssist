import { getSectorStatistics } from "../repository/statistique.repository.js";

export async function getSectorStatisticsService(clientId, filters) {
  return await getSectorStatistics(clientId, filters);
}