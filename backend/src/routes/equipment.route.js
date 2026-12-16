import { Router } from "express";
import { authorizeRoles, verifyToken } from "../middlewares/verify.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createEquipmentSchema,
  equipmentIdSchema,
  equipmentSiteQuerySchema,
  updateEquipmentSchema,
} from "../validators/equipment.validation.js";
import {
  editEquipment,
  getEquipment,
  listEquipments,
  removeEquipment,
  storeEquipment,
} from "../controllers/equipment.controller.js";

const router = Router();
const clientOnly = [verifyToken, authorizeRoles("client")];

router.get("/", ...clientOnly, validate({ query: equipmentSiteQuerySchema }), listEquipments);
router.post("/", ...clientOnly, validate({ body: createEquipmentSchema }), storeEquipment);
router.get("/:id", ...clientOnly, validate({ params: equipmentIdSchema }), getEquipment);
router.patch(
  "/:id",
  ...clientOnly,
  validate({ params: equipmentIdSchema, body: updateEquipmentSchema }),
  editEquipment,
);
router.delete("/:id", ...clientOnly, validate({ params: equipmentIdSchema }), removeEquipment);

export default router;
