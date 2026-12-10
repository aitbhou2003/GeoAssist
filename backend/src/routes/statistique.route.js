import { Router } from "express";
import { authorizeRoles, verifyToken } from "../middlewares/verify.middleware.js";
import { getSectorStatisticsSchema } from "../validators/statistique.validator.js";
import { validate } from "../middlewares/validate.middleware.js";
import { getSectorStatisticsController } from "../controllers/statistique.controller.js";


const router = Router()


router.get(
  "/secteurs",
  verifyToken,
  authorizeRoles("client"),
  validate({ query: getSectorStatisticsSchema }),
  getSectorStatisticsController
);

export default router;
