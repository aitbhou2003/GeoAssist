import Site from "../models/site.model.js";
import Secteur from "../models/secteur.model.js";

export async function findSitesByClient(clientId) {
  return await Site.find({ client: clientId })
    .populate("secteur", "code libelle actif")
    .sort({ createdAt: -1 });
}

export async function createSite(siteData) {
  const site = await Site.create(siteData);

  return await site.populate("secteur", "code libelle actif");
}


export async function findSecteurById(id) {
  return await Secteur.findById(id);
}