import {
    acceptInterventionService,
  createInterventionService,
  getInterventionsService,
  getNearbyInterventionsService,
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


export async function getNearbyInterventions(req, res, next) {
  try {
    const technicienId = req.user.userId;
    const rayon = req.query.rayon;

    const interventions = await getNearbyInterventionsService(
      technicienId,
      rayon
    );

    return res.status(200).json({
      success: true,
      message: "Interventions proches récupérées avec succès",
      data: interventions,
    });
  } catch (error) {
    next(error);
  }
}




export async function acceptIntervention(req, res, next) {
  try {
    const technicienId = req.user.userId;
    const interventionId = req.params.id;

    const intervention = await acceptInterventionService(
      technicienId,
      interventionId
    );

    return res.status(200).json({
      success: true,
      message: "Intervention prise en charge avec succès",
      data: intervention,
    });
  } catch (error) {
    next(error);
  }
}