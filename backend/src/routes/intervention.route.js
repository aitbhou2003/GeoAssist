import { Router } from "express";
import {
  authorizeRoles,
  verifyToken,
} from "../middlewares/verify.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createInterventionSchema } from "../validators/intervention.validation.js";
import { storeIntervention } from "../controllers/intervention.controller.js";
const router = Router();

router.post(
  "/",
  verifyToken,
  authorizeRoles("client"),
  validate({ body: createInterventionSchema }),
  storeIntervention,
);


export default router