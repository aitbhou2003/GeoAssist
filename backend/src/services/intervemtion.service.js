import {
  addNoteToIntervention,
  claimIntervention,
  createIntervention,
  findInterventionById,
  findInterventionHistory,
  findInterventions,
  findNearbyInterventions,
  hasActiveIntervention,
  isOpenInterventionWithinRadius,
  updateInterventionStatus,
  updateInterventionPriority,
} from "../repository/intervention.repository.js";
import { findEquipmentByIdForSite } from "../repository/equipment.repository.js";
import { notifyEligibleTechnicians, notifyUser } from "./notification.service.js";
import { calculateSlaDeadlines, withInterventionSla } from "../config/slaPolicy.js";
import { getClientSlaSummaryService } from "./sla.service.js";
import { findSecteurById } from "../repository/secteurs.repository.js";
import { findSiteWithSecteurById } from "../repository/site.repository.js";
import {
  findTechnicienLocationById,
  releaseTechnicienReservation,
  reserveTechnicienForIntervention,
} from "../repository/technicien.repository.js";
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

  if (!secteur || secteur.actif !== true) {
    throw new AppError("secteur introuvalbe ou disactif", 400);
  }

  let equipmentId = null;
  if (interventionData.equipement) {
    const equipment = await findEquipmentByIdForSite(
      interventionData.equipement,
      site._id,
    );
    if (!equipment) {
      throw new AppError("L'équipement ne dépend pas du site sélectionné", 400);
    }
    equipmentId = equipment._id;
  }

  const priorite = interventionData.priorite || "normal";
  const slaDeadlines = calculateSlaDeadlines(priorite);

  const intervention = await createIntervention({
    titre: interventionData.titre,
    description: interventionData.description,
    priorite,
    ...slaDeadlines,
    client: clientId,
    site: site._id,
    equipement: equipmentId,
    secteur: site.secteur._id,
    location: site.location,
    statut: "a_prendre_en_charge",
    historique: [
      {
        statut: "a_prendre_en_charge",
        acteur: clientId,
        date: new Date(),
      },
    ],
  });

  await notifyEligibleTechnicians(intervention);

  return withInterventionSla(intervention);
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

  if (query.priorite) {
    filters.priorite = query.priorite;
  }

  const interventions = await findInterventions(filters);
  const withSla = interventions.map((intervention) => withInterventionSla(intervention));
  return query.enRetard === true || query.enRetard === "true"
    ? withSla.filter((intervention) => intervention.sla.isOverdue)
    : withSla;
}

export async function getNearbyInterventionsService(technicienId, rayon, priorite) {
  const technicien = await findTechnicienLocationById(technicienId);

  if (!technicien) {
    throw new AppError("Technicien introuvable", 404);
  }

  if (!technicien.disponible) {
    throw new AppError(
      "Vous devez être disponible pour rechercher des interventions",
      403,
    );
  }

  if (!technicien.location) {
    throw new AppError(
      "Vous devez partager votre position avant de rechercher des interventions",
      400,
    );
  }

  const hasActiveMission = await hasActiveIntervention(technicienId);
  if (hasActiveMission) {
    throw new AppError("Vous avez déjà une intervention active", 409);
  }

  const interventions = await findNearbyInterventions(
    technicien.location,
    rayon,
    priorite,
  );

  return interventions;
}

export async function updateInterventionPriorityService(
  clientId,
  interventionId,
  priorite,
) {
  const intervention = await findInterventionById(interventionId);

  if (!intervention) {
    throw new AppError("Intervention introuvable", 404);
  }

  if (intervention.client?.toString() !== clientId.toString()) {
    throw new AppError("Vous n'êtes pas autorisé à modifier cette intervention", 403);
  }

  if (intervention.statut !== "a_prendre_en_charge" || intervention.technicien) {
    throw new AppError(
      "La priorité ne peut être modifiée que tant que l'intervention est disponible",
      409,
    );
  }

  const deadlines = calculateSlaDeadlines(priorite, intervention.createdAt);
  const updatedIntervention = await updateInterventionPriority(
    interventionId,
    clientId,
    priorite,
    deadlines,
  );

  if (!updatedIntervention) {
    throw new AppError(
      "L'intervention a changé, veuillez actualiser la page",
      409,
    );
  }

  return withInterventionSla(updatedIntervention);
}

export async function acceptInterventionService(
  technicienId,
  interventionId,
  rayon,
) {
  const technicien = await findTechnicienLocationById(technicienId);

  if (!technicien) {
    throw new AppError("Technicien introuvable", 404);
  }

  if (!technicien.disponible) {
    throw new AppError("Vous êtes actuellement indisponible", 403);
  }

  if (!technicien.location) {
    throw new AppError(
      "Enregistrez votre position avant de prendre une intervention",
      400,
    );
  }

  const withinRadius = await isOpenInterventionWithinRadius(
    interventionId,
    technicien.location,
    rayon,
  );

  if (!withinRadius) {
    throw new AppError(
      "Cette intervention n'est plus disponible ou se trouve hors de votre rayon",
      409,
    );
  }

  const reserved = await reserveTechnicienForIntervention(
    technicienId,
    interventionId,
  );

  if (!reserved) {
    throw new AppError(
      "Vous avez déjà une mission active ou êtes indisponible",
      409,
    );
  }

  try {
    const intervention = await claimIntervention(interventionId, technicienId);

    if (!intervention) {
      throw new AppError(
        "Cette intervention vient d'être prise par un autre technicien",
        409,
      );
    }

    await notifyUser(intervention.client, {
      type: "intervention_accepted",
      message: `Un technicien a pris en charge « ${intervention.titre} »`,
      intervention: intervention._id,
    });

    return withInterventionSla(intervention);
  } catch (error) {
    await releaseTechnicienReservation(technicienId, interventionId);
    throw error;
  }
}

export async function startInterventionService(technicienId, interventionId) {
  const intervention = await findInterventionById(interventionId);

  if (!intervention) {
    throw new AppError("Intervention introuvable", 404);
  }

  if (intervention.technicien?.toString() !== technicienId) {
    throw new AppError("Vous n'êtes pas affecté à cette intervention", 403);
  }

  if (intervention.statut !== "affectee") {
    throw new AppError("Cette intervention ne peut pas être démarrée", 409);
  }

  const updatedIntervention = await updateInterventionStatus(
    interventionId,
    technicienId,
    "affectee",
    "en_cours",
  );

  if (!updatedIntervention) {
    throw new AppError(
      "Le statut de l'intervention a changé, veuillez réessayer",
      409,
    );
  }

  await notifyUser(intervention.client, {
    type: "intervention_started",
    message: `L'intervention « ${intervention.titre} » a commencé`,
    intervention: intervention._id,
  });

  return withInterventionSla(updatedIntervention);
}

export async function finishInterventionService(technicienId, interventionId) {
  const intervention = await findInterventionById(interventionId);

  if (!intervention) {
    throw new AppError("Intervention introuvable", 404);
  }

  if (intervention.technicien?.toString() !== technicienId) {
    throw new AppError("Vous n'êtes pas affecté à cette intervention", 403);
  }

  if (intervention.statut !== "en_cours") {
    throw new AppError("Cette intervention ne peut pas être terminée", 409);
  }

  const updatedIntervention = await updateInterventionStatus(
    interventionId,
    technicienId,
    "en_cours",
    "terminee",
  );

  if (!updatedIntervention) {
    throw new AppError(
      "Le statut de l'intervention a changé, veuillez réessayer",
      409,
    );
  }

  await notifyUser(intervention.client, {
    type: "intervention_completed",
    message: `L'intervention « ${intervention.titre} » est terminée`,
    intervention: intervention._id,
  });

  return withInterventionSla(updatedIntervention);
}

export async function addNoteService(userId, userRole, interventionId, text) {
  const intervention = await findInterventionById(interventionId);

  if (!intervention) {
    throw new AppError("Intervention introuvable", 404);
  }

  const isClientAuteur =
    userRole === "client" &&
    intervention.client?.toString() === userId.toString();
  const isTechnicienAffecte =
    userRole === "technicien" &&
    intervention.technicien?.toString() === userId.toString();
  if (!isClientAuteur && !isTechnicienAffecte) {
    throw new AppError(
      "Vous n'êtes pas autorisé à ajouter une note à cette intervention",
      403,
    );
  }

  if (!["a_prendre_en_charge","affectee", "en_cours"].includes(intervention.statut)) {
    throw new AppError(
      "Impossible d'ajouter une note à une intervention terminée",
      409,
    );
  }

  const updatedIntervention = await addNoteToIntervention(
    interventionId,
    userId,
    userRole,
    text,
  );

  if (!updatedIntervention) {
    throw new AppError(
      "Impossible d'ajouter la note, le statut de l'intervention a changé",
      409,
    );
  }

  const recipient =
    userRole === "client"
      ? updatedIntervention.technicien?._id || intervention.technicien
      : intervention.client;
  await notifyUser(recipient, {
    type: "new_note",
    message: `Nouvelle note sur « ${intervention.titre} »`,
    intervention: intervention._id,
  });

  return withInterventionSla(updatedIntervention);
}

export async function getInterventionHistoryService(
  interventionId,
  userId,
  userRole,
) {
  if (!["client", "technicien"].includes(userRole)) {
    throw new AppError("Accès non autorisé", 403);
  }

  const intervention = await findInterventionHistory(
    interventionId,
    userId,
    userRole,
  );

  if (!intervention) {
    throw new AppError("Intervention introuvable ou accès non autorisé", 404);
  }

  return withInterventionSla(intervention);
}

export async function getClientSlaSummary(clientId) {
  return await getClientSlaSummaryService(clientId);
}
