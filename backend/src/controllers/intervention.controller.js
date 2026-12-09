import {
  createInterventionService,
  getInterventionsService,
} from "../services/intervemtion.service.js";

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

export async function getMyInterventions(req, res, next) {
  try {
    const userId = req.user.userId;
    const userRole = req.user.userRole;

    const interventions = await getInterventionsService(
      userId,
      userRole,
      req.query,
    );

    return res.status(200).json({
      success: true,
      count: interventions.length,
      message: "Interventions recuperees avec succes",
      data: interventions,
    });
  } catch (error) {
    next(error);
  }
}
