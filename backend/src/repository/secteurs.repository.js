import Secteur from "../models/secteur.model.js";

export async function getAllSecteursRepository(actif) {
  const filter = {};

  if (actif !== undefined) {
    filter.actif = actif;
  }

  return await Secteur.find(filter);
}
