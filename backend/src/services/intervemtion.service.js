import { claimIntervention, createIntervention, findInterventions, findNearbyInterventions, hasActiveIntervention } from "../repository/intervention.repository.js";
import { findSecteurById } from "../repository/secteurs.repository.js";
import { findSiteWithSecteurById } from "../repository/site.repository.js";
import { findTechnicienById, findTechnicienLocationById } from "../repository/technicien.repository.js";
import AppError from "../utils/AppError.js";

export async function createInterventionService(interventionData, clientId) {
  const site = await findSiteWithSecteurById(interventionData.site);

  if (!site) {
    throw new AppError("site introuvalble", 404);
  }

  if (site.client.toString() !== clientId.toString()) {
    throw new AppError("vous n'avez pas l'autorixation a se site", 403);
  }
  

  const secteur = await findSecteurById(site.secteur);

  if (!secteur || secteur.actif === false) {
    throw new AppError("secteur introuvalbe ou disactif", 400);
  }

  const intervention = await createIntervention({
    titre: interventionData.titre,
    description: interventionData.description,
    client: clientId,
    site: site._id,
    secteur: site.secteur._id,
    location: site.location,
    statut: "a_prendre_en_charge",
    history: [
      {
        statut: "a_prendre_en_charge",
        acteur: clientId,
        date: new Date(),
      },
    ],
  });

  return intervention;
}


export async function getInterventionsService(userId, userRole, query) {
  const filters = {};

  if (userRole === "client") {
    filters.client = userId;
  } else if (userRole === "technicien") {
    filters.technicien = userId;
  } else {
    throw new AppError("Rôle non autorisé", 403);
  }

  if (query.statut) {
    filters.statut = query.statut;
  }

  if (query.secteur) {
    filters.secteur = query.secteur;
  }

  return await findInterventions(filters);
}


export async function getNearbyInterventionsService(technicienId, rayon) {
  const technicien = await findTechnicienLocationById(technicienId);

  if (!technicien) {
    throw new AppError("Technicien introuvable", 404);
  }

  if (!technicien.location) {
    throw new AppError(
      "Vous devez partager votre position avant de rechercher des interventions",
      400
    );
  }

  const interventions = await findNearbyInterventions(
    technicien.location,
    rayon
  );

  return interventions;
}





export async function acceptInterventionService(
  technicienId,
  interventionId
) {
  const technicien = await findTechnicienById(technicienId);

  if (!technicien) {
    throw new AppError("Technicien introuvable", 404);
  }

  if (!technicien.disponible) {
    throw new AppError(
      "Vous êtes actuellement indisponible",
      403
    );
  }

  const hasActiveMission = await hasActiveIntervention(technicienId);

  if (hasActiveMission) {
    throw new AppError(
      "Vous avez déjà une intervention active",
      409
    );
  }

  const intervention = await claimIntervention(
    interventionId,
    technicienId
  );

  if (!intervention) {
    throw new AppError(
      "Intervention introuvable ou déjà prise en charge",
      409
    );
  }

  return intervention;
}
