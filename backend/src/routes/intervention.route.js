import { Router } from "express";
import {
  authorizeRoles,
  verifyToken,
} from "../middlewares/verify.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createInterventionSchema, getInterventionsSchema } from "../validators/intervention.validation.js";
import { getMyInterventions, storeIntervention } from "../controllers/intervention.controller.js";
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
  validate({query : getInterventionsSchema}),
  getMyInterventions
);


export default router