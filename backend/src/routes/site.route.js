import { createMySite, getMySites } from "../controllers/site.controller.js";

import { Router } from "express";
import {
  authorizeRoles,
  verifyToken,
} from "../middlewares/verify.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createSiteSchema } from "../validators/site.validator.js";
const router = Router();

router.get("/", verifyToken, authorizeRoles("client"), getMySites);

router.post(
  "/",
  verifyToken,
  authorizeRoles("client"),
  validate({ body: createSiteSchema }),
  createMySite,
);

export default router;
