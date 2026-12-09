import { getAllSecteurs } from "../controllers/secteur.controller.js";

import { Router } from "express";
import { authorizeRoles, verifyToken } from "../middlewares/verify.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { getSecteursSchema } from "../validators/secteur.validation.js";

const router = Router();

router.get(
  "/",
  verifyToken,
  authorizeRoles("client", "technicien"),
  validate({query : getSecteursSchema}),
  getAllSecteurs,
);



export default router