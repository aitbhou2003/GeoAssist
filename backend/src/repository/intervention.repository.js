import Intervention from "../models/intervention.model.js";

export async function existsInterventionBySite(siteId) {
  return await Intervention.exists({ site: siteId });
}

export async function createIntervention(interventionData) {
  const intervention = await Intervention.create(interventionData);

  return intervention
}


export async function findInterventions(filters) {
  return await Intervention.find(filters)
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle actif")
    .populate("client", "nom email")
    .populate("technicien", "nom email")
    .sort({ createdAt: -1 });
}