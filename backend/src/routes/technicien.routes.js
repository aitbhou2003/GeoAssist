import express from "express";
import {
  updateMyDisponibilite,
  updateMyLocation,
} from "../controllers/technicien.controller.js";
import {
  updateTechnicienDisponibiliteSchema,
  updateTechnicienLocationSchema,
} from "../validators/technicien.validator.js";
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

router.patch(
  "/me/position",
  verifyToken,
  authorizeRoles("technicien"),
  validate({ body: updateTechnicienLocationSchema }),
  updateMyLocation,
);

router.patch(
  "/me/disponibilite",
  verifyToken,
  authorizeRoles("technicien"),
  validate({ body: updateTechnicienDisponibiliteSchema }),
  updateMyDisponibilite,
);

export default router;
