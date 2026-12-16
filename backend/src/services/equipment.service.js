import {
  createEquipment,
  deleteEquipment,
  findEquipmentById,
  findEquipmentsBySite,
  updateEquipment,
} from "../repository/equipment.repository.js";
import { findSiteById } from "../repository/site.repository.js";
import { existsInterventionByEquipment } from "../repository/intervention.repository.js";
import AppError from "../utils/AppError.js";

function idOf(reference) {
  return reference?._id || reference;
}

async function findOwnedSite(siteId, clientId) {
  const site = await findSiteById(siteId);
  if (!site) throw new AppError("Site introuvable", 404);
  if (site.client.toString() !== clientId.toString()) {
    throw new AppError("Vous n'avez pas accès à ce site", 403);
  }
  return site;
}

function validateWarrantyDates(dateInstallation, dateFinGarantie) {
  if (
    dateInstallation &&
    dateFinGarantie &&
    new Date(dateFinGarantie) < new Date(dateInstallation)
  ) {
    throw new AppError(
      "La fin de garantie doit être postérieure à la date d'installation",
      400,
    );
  }
}

export async function getEquipmentsBySiteService(siteId, clientId) {
  await findOwnedSite(siteId, clientId);
  return await findEquipmentsBySite(siteId);
}

export async function getEquipmentService(equipmentId, clientId) {
  const equipment = await findEquipmentById(equipmentId);
  if (!equipment) throw new AppError("Équipement introuvable", 404);
  await findOwnedSite(idOf(equipment.site), clientId);
  return equipment;
}

export async function createEquipmentService(equipmentData, clientId) {
  await findOwnedSite(equipmentData.site, clientId);
  validateWarrantyDates(equipmentData.dateInstallation, equipmentData.dateFinGarantie);
  return await createEquipment({
    ...equipmentData,
    etat: equipmentData.etat || "fonctionnel",
  });
}

export async function updateEquipmentService(equipmentId, changes, clientId) {
  const equipment = await findEquipmentById(equipmentId);
  if (!equipment) throw new AppError("Équipement introuvable", 404);
  await findOwnedSite(idOf(equipment.site), clientId);

  const nextSiteId = changes.site || idOf(equipment.site);
  if (changes.site) await findOwnedSite(changes.site, clientId);

  const isMovingToAnotherSite = nextSiteId.toString() !== idOf(equipment.site).toString();
  if (isMovingToAnotherSite && await existsInterventionByEquipment(equipmentId)) {
    throw new AppError(
      "Impossible de déplacer un équipement déjà lié à une intervention",
      409,
    );
  }

  const nextInstallationDate = Object.hasOwn(changes, "dateInstallation")
    ? changes.dateInstallation
    : equipment.dateInstallation;
  const nextWarrantyEndDate = Object.hasOwn(changes, "dateFinGarantie")
    ? changes.dateFinGarantie
    : equipment.dateFinGarantie;
  validateWarrantyDates(nextInstallationDate, nextWarrantyEndDate);

  return await updateEquipment(equipmentId, changes);
}

export async function deleteEquipmentService(equipmentId, clientId) {
  const equipment = await findEquipmentById(equipmentId);
  if (!equipment) throw new AppError("Équipement introuvable", 404);
  await findOwnedSite(idOf(equipment.site), clientId);

  if (await existsInterventionByEquipment(equipmentId)) {
    throw new AppError(
      "Impossible de supprimer un équipement lié à une intervention",
      409,
    );
  }

  await deleteEquipment(equipmentId);
  return true;
}
