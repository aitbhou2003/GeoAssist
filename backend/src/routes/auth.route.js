import { Router } from "express";
import { getMe, login } from "../controllers/auth.controller.js";
import {
  authorizeRoles,
  verifyToken,
} from "../middlewares/verify.middleware.js";

const router = Router();

router.post("/login", login);
router.get("/me", verifyToken, authorizeRoles("client", "technicien"), getMe);



export default router