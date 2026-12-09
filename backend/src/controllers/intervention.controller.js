import { createInterventionService } from "../services/intervemtion.service.js";

export async function storeIntervention(req, res, next) {
  try {
    const userId = req.user.userId;
    const interventionData = req.body;

    const intervention = await createInterventionService(
      interventionData,
      userId,
    );

    return res.status(201).json({
      success: true,
      message: "itervention cree avec succes",
      data: intervention,
    });
  } catch (error) {
    next(error);
  }
}
