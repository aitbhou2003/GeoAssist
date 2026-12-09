import { getAllSecteursService } from "../services/secteur.service.js";

export async function getAllSecteurs(req, res, next) {
  try {
    const actif = req.query.actif;
    const secteurs = await getAllSecteursService(actif);

    return res.status(200).json({
      success: true,
      message: "secteurs recupirer avec succe",
      data :secteurs,
    });
  } catch (error) {
    next(error);
  }
}
