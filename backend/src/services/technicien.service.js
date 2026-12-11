import { updateTechnicienLocation } from "../repository/technicien.repository.js";
import AppError from "../utils/AppError.js";

export async function updateTechnicienLocationService(technicienId, data) {
  const technicien = await updateTechnicienLocation(
    technicienId,
    data
  );

  if (!technicien) {
    throw new AppError("Technicien introuvable", 404);
  }

  return technicien;
}


export async function updateTechnicienDisponibiliteService(
  technicienId,
  disponible
) {
  const technicien = await updateTechnicienLocation(technicienId, {
    disponible,
  });

  if (!technicien) {
    throw new AppError("Technicien introuvable", 404);
  }

  return technicien;
}