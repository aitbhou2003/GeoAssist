import api from "./api";

export async function createIntervention(interventionData) {
  const response = await api.post("/interventions", interventionData);
  return response.data;
}


export async function getMyInterventions(filters = {}) {
  const response = await api.get("/interventions", { params: filters });
  return response.data;
}

export async function getClientSlaSummary() {
  const response = await api.get("/interventions/sla-summary");
  return response.data;
}

export async function getInterventionDetails(id) {
  const response = await api.get(`/interventions/${id}/historique`);
  return response.data;
}


export async function findNearbyInterventions(rayon, priorite) {
  const response = await api.get("/interventions/proches", {
    params: { rayon, ...(priorite ? { priorite } : {}) },
  });
  return response.data;
}

export async function updateInterventionPriority(id, priorite) {
  const response = await api.patch(`/interventions/${id}/priorite`, { priorite });
  return response.data;
}

export async function acceptIntervention(id, rayon) {
  const response = await api.patch(`/interventions/${id}/accepter`, {
    rayon: Number(rayon),
  });
  return response.data;
}

export async function startIntervention(id) {
  const response = await api.patch(`/interventions/${id}/demarrer`);
  return response.data;
}

export async function finishIntervention(id) {
  const response = await api.patch(`/interventions/${id}/terminer`);
  return response.data;
}

export async function addInterventionNote(id, text) {
  const response = await api.post(`/interventions/${id}/notes`, { text });
  return response.data;
}
