import {
  acceptInterventionService,
  addNoteService,
  createInterventionService,
  finishInterventionService,
  getInterventionHistoryService,
  getInterventionsService,
  getNearbyInterventionsService,
  startInterventionService,
  updateInterventionPriorityService,
  getClientSlaSummary as getClientSlaSummaryService,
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
      req.validated?.query || req.query,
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

export async function getClientSlaSummary(req, res, next) {
  try {
    const summary = await getClientSlaSummaryService(req.user.userId);
    return res.status(200).json({
      success: true,
      data: summary,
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
      rayon,
      req.query.priorite,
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

export async function updateInterventionPriority(req, res, next) {
  try {
    const intervention = await updateInterventionPriorityService(
      req.user.userId,
      req.params.id,
      req.body.priorite,
    );

    return res.status(200).json({
      success: true,
      message: "Priorité modifiée avec succès",
      data: intervention,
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
      interventionId,
      req.body.rayon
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

export async function startIntervention(req, res, next) {
  try {
    const technicienId = req.user.userId;
    const interventionId = req.params.id;

    const intervention = await startInterventionService(
      technicienId,
      interventionId,
    );

    return res.status(200).json({
      success: true,
      message: "Intervention démarrée avec succès",
      data: intervention,
    });
  } catch (error) {
    next(error);
  }
}

export async function finishIntervention(req, res, next) {
  try {
    const technicienId = req.user.userId;
    const interventionId = req.params.id;

    const intervention = await finishInterventionService(
      technicienId,
      interventionId,
    );

    return res.status(200).json({
      success: true,
      message: "Intervention terminée avec succès",
      data: intervention,
    });
  } catch (error) {
    next(error);
  }
}

export async function addNote(req, res, next) {
  try {
    const userId = req.user.userId;
    const userRole = req.user.userRole;
    const interventionId = req.params.id;
    const { text } = req.body;

    const intervention = await addNoteService(
      userId,
      userRole,
      interventionId,
      text,
    );

    return res.status(201).json({
      success: true,
      message: "Note ajoutée avec succès",
      data: intervention,
    });
  } catch (error) {
    next(error);
  }
}

export async function getInterventionHistory(req, res, next) {
  try {
    const userId = req.user.userId;
    const userRole = req.user.userRole;
    const interventionId = req.params.id;

    const intervention = await getInterventionHistoryService(
      interventionId,
      userId,
      userRole,
    );

    return res.status(200).json({
      success: true,
      message: "Historique récupéré avec succès",
      data: intervention,
    });
  } catch (error) {
    next(error);
  }
}
