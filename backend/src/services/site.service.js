import { existsInterventionBySite } from "../repository/intervention.repository.js";
import { findActiveSecteurContainingPoint, findSecteurById } from "../repository/secteurs.repository.js";
import {
  createSite,
  findSiteById,
  findSitesByClient,
  updateSite,
} from "../repository/site.repository.js";
import AppError from "../utils/AppError.js";

export async function getSitesByClient(clientId) {
  return await findSitesByClient(clientId);
}

export async function createSiteService(siteData, clientId) {
  const secteur = await findActiveSecteurContainingPoint(
    siteData.secteur,
    siteData.location,
  );
  if (!secteur) {
    throw new AppError("Secteur introuvable ou inactif", 400);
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

export async function updateSiteService(siteId, clientId, siteData) {
  const site = await findSiteById(siteId);
  if (!site) {
    throw new AppError("site introuvable", 404);
  }
  if (site.client.toString() !== clientId.toString()) {
    throw new AppError("vous n'avez pas l'acces a se site", 403);
  }

  const interventionExists = await existsInterventionBySite(site._id);
  console.log(interventionExists);

  const secteurChnaged =
    siteData.secteur && siteData.secteur !== site.secteur.toString();

  const locationChanged =
    siteData.location &&
    (siteData.location.type !== site.location.type ||
      siteData.location.coordinates[0] !== site.location.coordinates[0] ||
      siteData.location.coordinates[1] !== site.location.coordinates[1]);

  if (interventionExists && (secteurChnaged || locationChanged)) {
    throw new AppError(
      "Impossible de modifier le secteur ou la localisation : une intervention est déjà liée à ce site",
      409,
    );
  }

  if (secteurChnaged) {
    const newSecteur = await findSecteurById(siteData.secteur);

    if (!newSecteur || newSecteur.actif === false) {
      throw new AppError("Le nouveau secteur est introuvable ou inactif", 400);
    }
  }
  const updatedSite = await updateSite(siteId, siteData);
  return updatedSite;
}
