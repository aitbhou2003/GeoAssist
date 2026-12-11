import { updateTechnicienDisponibiliteService, updateTechnicienLocationService } from "../services/technicien.service.js";

export async function updateMyLocation(req, res, next) {
  try {
    const technicienId = req.user.userId;

    const technicien = await updateTechnicienLocationService(
      technicienId,
      req.body,
    );

    return res.status(200).json({
      success: true,
      message: "Position mise à jour avec succès",
      data: technicien,
    });
  } catch (error) {
    next(error);
  }
}


export async function updateMyDisponibilite(req, res, next) {
  try {
    const technicienId = req.user.userId;
    const { disponible } = req.body;

    const technicien = await updateTechnicienDisponibiliteService(
      technicienId,
      disponible
    );

    return res.status(200).json({
      success: true,
      message: "Disponibilité mise à jour avec succès",
      data: technicien,
    });
  } catch (error) {
    next(error);
  }
}
