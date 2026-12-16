import { Router } from "express";
import {
  authorizeRoles,
  verifyToken,
} from "../middlewares/verify.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  acceptInterventionSchema,
  addNoteSchema,
  createInterventionSchema,
  getInterventionsSchema,
  getNearbyInterventionsSchema,
  interventionIdSchema,
  updateInterventionPrioritySchema,
} from "../validators/intervention.validation.js";
import {
  acceptIntervention,
  addNote,
  finishIntervention,
  getInterventionHistory,
  getMyInterventions,
  getClientSlaSummary,
  getNearbyInterventions,
  startIntervention,
  storeIntervention,
  updateInterventionPriority,
} from "../controllers/intervention.controller.js";
const router = Router();

router.post(
  "/",
  verifyToken,
  authorizeRoles("client"),
  validate({ body: createInterventionSchema }),
  storeIntervention,
);

router.get(
  "/",
  verifyToken,
  authorizeRoles("client", "technicien"),
  validate({ query: getInterventionsSchema }),
  getMyInterventions,
);

router.get(
  "/proches",
  verifyToken,
  authorizeRoles("technicien"),
  validate({ query: getNearbyInterventionsSchema }),
  getNearbyInterventions,
);

router.get(
  "/sla-summary",
  verifyToken,
  authorizeRoles("client"),
  getClientSlaSummary,
);

router.patch(
  "/:id/priorite",
  verifyToken,
  authorizeRoles("client"),
  validate({
    params: interventionIdSchema,
    body: updateInterventionPrioritySchema,
  }),
  updateInterventionPriority,
);

router.patch(
  "/:id/accepter",
  verifyToken,
  authorizeRoles("technicien"),
  validate({ params: interventionIdSchema,body: acceptInterventionSchema   }),
  acceptIntervention,
);

router.patch(
  "/:id/demarrer",
  verifyToken,
  authorizeRoles("technicien"),
  validate({ params: interventionIdSchema }),
  startIntervention,
);

router.patch(
  "/:id/terminer",
  verifyToken,
  authorizeRoles("technicien"),
  validate({ params: interventionIdSchema }),
  finishIntervention,
);

router.post(
  "/:id/notes",
  verifyToken,
  authorizeRoles("technicien","client"),
  validate({
    params: interventionIdSchema,
    body: addNoteSchema,
  }),
  addNote,
);

router.get(
  "/:id/historique",
  verifyToken,
  authorizeRoles("client", "technicien"),
  validate({
    params: interventionIdSchema,
  }),
  getInterventionHistory,
);

export default router;
