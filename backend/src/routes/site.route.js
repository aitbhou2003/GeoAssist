import { createMySite, getMySites, updateMySite } from "../controllers/site.controller.js";

import { Router } from "express";
import {
  authorizeRoles,
  verifyToken,
} from "../middlewares/verify.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createSiteSchema,
  siteIdSchema,
  updateSiteSchema,
} from "../validators/site.validator.js";
const router = Router();

router.get("/", verifyToken, authorizeRoles("client"), getMySites);

router.post(
  "/",
  verifyToken,
  authorizeRoles("client"),
  validate({ body: createSiteSchema }),
  createMySite,
);

router.patch(
  "/:id",
  verifyToken,
  authorizeRoles("client"),
  validate({ params: siteIdSchema }),
  validate({ body: updateSiteSchema }),
  updateMySite,
);

export default router;
