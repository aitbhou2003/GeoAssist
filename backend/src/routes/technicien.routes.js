import express from "express";

import { updateMyLocation } from "../controllers/technicien.controller.js";

import { updateTechnicienLocationSchema } from "../validators/technicien.validator.js";
import {
  authorizeRoles,
  verifyToken,
} from "../middlewares/verify.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = express.Router();

router.patch(
  "/me/location",
  verifyToken,
  authorizeRoles("technicien"),
  validate({ body: updateTechnicienLocationSchema }),
  updateMyLocation,
);

export default router;
