import api from "./api";

export async function createIntervention(interventionData) {
  const response = await api.post("/interventions", interventionData);
  return response.data;
}