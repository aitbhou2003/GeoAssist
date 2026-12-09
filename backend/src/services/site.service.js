import {
  createSite,
  findSecteurById,
  findSitesByClient,
} from "../repository/site.repository.js";
import AppError from "../utils/AppError.js";

export async function getSitesByClient(clientId) {
  return await findSitesByClient(clientId);
}

export async function createSiteService(siteData, clientId) {
  const secteur = await findSecteurById(siteData.secteur);


  if (!secteur || secteur.actif !== true) {
    throw new AppError("Secteur introuvable ou inactif",400)
  }

  const newSite = await createSite({
    nom: siteData.nom,
    adresse: siteData.adresse,
    location: siteData.location,
    secteur: secteur._id,
    client: clientId,
  });

  return newSite;
}
