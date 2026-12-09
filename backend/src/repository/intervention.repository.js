import Intervention from "../models/intervention.model.js";

export async function existsInterventionBySite(siteId) {
  return await Intervention.exists({ site: siteId });
}

export async function createIntervention(interventionData) {
  const intervention = await Intervention.create(interventionData);

  return intervention
}
